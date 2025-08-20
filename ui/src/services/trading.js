import { orderService, positionService } from './api';
import { ORDER_TYPES, ORDER_SIDES } from '../constants';

/**
 * Real Trading Service - PRODUCTION MODE - REAL ORDERS ONLY
 */
export class TradingService {
  constructor() {
    this.currentOrders = new Map();
    this.currentPositions = new Map();
    this.subscribers = new Set();
    this.accountId = null;
    this.contractId = null;
  }

  async initialize(accountId, contractId) {
    this.accountId = accountId;
    this.contractId = contractId;
    console.log(`🔥 PRODUCTION Trading service initialized for account ${accountId}, contract ${contractId}`);
    console.log('🚀 REAL ORDERS MODE - All orders will be placed via Topstep API');
  }

  subscribe(callback) {
    this.subscribers.add(callback);
    return () => {
      this.subscribers.delete(callback);
    };
  }

  notifySubscribers(event) {
    this.subscribers.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error('Error in trading subscriber callback:', error);
      }
    });
  }

  async placeMarketOrder(direction, size, customTag = null) {
    try {
      if (!this.accountId || !this.contractId) {
        throw new Error('Trading service not initialized');
      }

      const orderRequest = {
        accountId: this.accountId,
        contractId: this.contractId,
        type: ORDER_TYPES.MARKET,
        side: direction === 'BUY' ? ORDER_SIDES.BID : ORDER_SIDES.ASK,
        size: size,
        customTag: customTag || `Bot-${direction}-${Date.now()}`
      };

      console.log('🚀 PLACING REAL ORDER via Topstep API:', orderRequest);

      const response = await orderService.placeOrder(orderRequest);
      console.log('📈 Order API response:', response.data);

      if (response.data.success) {
        const order = {
          id: response.data.orderId,
          direction,
          size,
          type: 'MARKET',
          timestamp: new Date(),
          status: 'PENDING',
          customTag: orderRequest.customTag,
          isSimulated: false
        };

        this.currentOrders.set(order.id, order);

        this.notifySubscribers({
          type: 'ORDER_PLACED',
          order,
          timestamp: new Date()
        });

        console.log(`✅ REAL MARKET ORDER PLACED: ${direction} ${size} contracts - Order ID: ${order.id}`);
        return order;
      } else {
        const errorMessage = `Order failed: ${response.data.errorMessage || 'Unknown error'}`;
        console.error('❌ REAL ORDER FAILED:', {
          success: response.data.success,
          errorCode: response.data.errorCode,
          errorMessage: response.data.errorMessage
        });
        
        switch (response.data.errorCode) {
          case 1:
            console.error('❌ Account not found - check account ID');
            break;
          case 5:
            console.error('❌ Outside trading hours - market is closed');
            break;
          case 8:
            console.error('❌ Contract not found - check contract ID');
            break;
          case 9:
            console.error('❌ Contract not active - contract may be expired or not tradeable');
            break;
          case 3:
            console.error('❌ Insufficient funds in account');
            break;
          default:
            console.error('❌ Unknown error code:', response.data.errorCode);
        }
        
        const error = new Error(errorMessage);
        this.notifySubscribers({
          type: 'ORDER_ERROR',
          error: errorMessage,
          timestamp: new Date()
        });
        throw error;
      }

    } catch (error) {
      console.error('💥 Error placing REAL market order:', error);
      this.notifySubscribers({
        type: 'ORDER_ERROR',
        error: error.message,
        timestamp: new Date()
      });
      throw error;
    }
  }

  async cancelOrder(orderId) {
    try {
      console.log(`🚀 CANCELLING REAL ORDER: ${orderId}`);
      const response = await orderService.cancelOrder(this.accountId, orderId);

      if (response.data.success) {
        this.currentOrders.delete(orderId);
        this.notifySubscribers({
          type: 'ORDER_CANCELLED',
          orderId,
          timestamp: new Date()
        });
        console.log(`✅ REAL ORDER CANCELLED: ${orderId}`);
        return true;
      } else {
        throw new Error(response.data.errorMessage || 'Failed to cancel order');
      }
    } catch (error) {
      console.error('💥 Error cancelling order:', error);
      throw error;
    }
  }

  async getOpenPositions() {
    try {
      const response = await positionService.searchOpenPositions(this.accountId);
      
      if (response.data.success) {
        const positions = response.data.positions || [];
        this.currentPositions.clear();
        
        positions.forEach(position => {
          if (position.contractId === this.contractId) {
            this.currentPositions.set(position.contractId, {
              id: position.id,
              accountId: position.accountId,
              contractId: position.contractId,
              direction: position.type === 1 ? 'BUY' : 'SELL',
              size: position.size,
              averagePrice: position.averagePrice,
              timestamp: new Date(position.creationTimestamp),
              isSimulated: false
            });
          }
        });

        return Array.from(this.currentPositions.values());
      } else {
        throw new Error(response.data.errorMessage || 'Failed to get positions');
      }
    } catch (error) {
      console.error('💥 Error getting positions:', error);
      throw error;
    }
  }

  async closePosition(contractId) {
    try {
      console.log(`🚀 CLOSING REAL POSITION: ${contractId}`);
      const response = await positionService.closeContractPosition(this.accountId, contractId);

      if (response.data.success) {
        this.currentPositions.delete(contractId);
        this.notifySubscribers({
          type: 'POSITION_CLOSED',
          contractId,
          timestamp: new Date()
        });
        console.log(`✅ REAL POSITION CLOSED: ${contractId}`);
        return true;
      } else {
        throw new Error(response.data.errorMessage || 'Failed to close position');
      }
    } catch (error) {
      console.error('💥 Error closing position:', error);
      throw error;
    }
  }

  getCurrentOrders() {
    return Array.from(this.currentOrders.values());
  }

  getCurrentPositions() {
    return Array.from(this.currentPositions.values());
  }

  hasOpenPosition() {
    return this.currentPositions.has(this.contractId);
  }

  getOpenPosition() {
    return this.currentPositions.get(this.contractId) || null;
  }
}

export const tradingService = new TradingService();
export default tradingService;
