import { historyService } from './api';
import { BAR_UNITS } from '../constants';

/**
 * Market Data Service for real-time price feeds using retrieveBars API
 */
export class MarketDataService {
  constructor() {
    this.subscribers = new Set();
    this.currentPrice = null;
    this.lastBarTime = null;
    this.isRunning = false;
    this.intervalId = null;
    this.contractId = null;
    this.priceHistory = [];
  }

  /**
   * Start the market data feed for a specific contract
   * @param {string} contractId - The contract ID to get data for
   * @param {number} intervalMs - Update interval in milliseconds (default 2000ms)
   */
  async start(contractId, intervalMs = 2000) {
    if (this.isRunning) {
      await this.stop();
    }

    this.contractId = contractId;
    this.isRunning = true;

    // Get initial historical data to establish price context
    await this.getInitialData();

    // Start the real-time polling loop
    this.intervalId = setInterval(async () => {
      try {
        await this.fetchLatestBar();
      } catch (error) {
        console.error('Error fetching market data:', error);
        this.notifySubscribers({
          type: 'ERROR',
          error: error.message,
          timestamp: new Date()
        });
      }
    }, intervalMs);

    console.log(`Market data feed started for ${contractId} with ${intervalMs}ms interval`);
  }

  /**
   * Stop the market data feed
   */
  async stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.isRunning = false;
    this.contractId = null;
    console.log('Market data feed stopped');
  }

  /**
   * Subscribe to market data updates
   * @param {Function} callback - Callback function to receive updates
   */
  subscribe(callback) {
    this.subscribers.add(callback);
    
    // Send current price immediately if available
    if (this.currentPrice !== null) {
      callback({
        type: 'PRICE_UPDATE',
        price: this.currentPrice,
        timestamp: new Date(),
        history: this.priceHistory.slice(-20) // Send last 20 price points
      });
    }

    // Return unsubscribe function
    return () => {
      this.subscribers.delete(callback);
    };
  }

  /**
   * Try alternative parameters if the initial request fails
   */
  async tryAlternativeParams() {
    const alternativeConfigs = [
      {
        description: "1-month range with minute bars",
        timeRange: 30 * 24 * 60 * 60 * 1000, // 30 days
        unit: BAR_UNITS.MINUTE,
        unitNumber: 1,
        limit: 100
      },
      {
        description: "1-week range with minute bars", 
        timeRange: 7 * 24 * 60 * 60 * 1000, // 7 days
        unit: BAR_UNITS.MINUTE,
        unitNumber: 1,
        limit: 100
      },
      {
        description: "1-day range with minute bars",
        timeRange: 24 * 60 * 60 * 1000, // 1 day
        unit: BAR_UNITS.MINUTE,
        unitNumber: 1,
        limit: 100
      }
    ];

    for (const config of alternativeConfigs) {
      try {
        console.log(`Trying alternative config: ${config.description}`);
        
        const endTime = new Date();
        const startTime = new Date(endTime.getTime() - config.timeRange);
        
        const params = {
          contractId: this.contractId,
          live: false,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          unit: config.unit,
          unitNumber: config.unitNumber,
          limit: config.limit,
          includePartialBar: true
        };

        const response = await historyService.retrieveBars(params);
        
        if (response.data.success && response.data.bars && response.data.bars.length > 0) {
          console.log(`✓ Alternative config worked: ${config.description}, got ${response.data.bars.length} bars`);
          
          const bars = response.data.bars;
          
          // Process historical bars
          this.priceHistory = bars.map(bar => ({
            price: bar.c, // Closing price
            timestamp: new Date(bar.t),
            volume: bar.v,
            open: bar.o,
            high: bar.h,
            low: bar.l
          }));

          // Set current price to the latest bar's close
          const latestBar = bars[bars.length - 1];
          this.currentPrice = latestBar.c;
          this.lastBarTime = new Date(latestBar.t);

          console.log(`Loaded ${bars.length} historical bars with alternative params, current price: ${this.currentPrice}`);
          
          // Notify subscribers with initial data
          this.notifySubscribers({
            type: 'INITIAL_DATA',
            price: this.currentPrice,
            timestamp: this.lastBarTime,
            history: this.priceHistory
          });
          return;
        }
      } catch (error) {
        console.log(`Alternative config failed: ${config.description}`, error.message);
        continue;
      }
    }
    
    // If all alternatives failed, throw error
    throw new Error('All alternative parameter configurations failed');
  }

  /**
   * Get initial historical data to establish price context
   */
  async getInitialData() {
    try {
      const endTime = new Date();
      const startTime = new Date(endTime.getTime() - (7 * 24 * 60 * 60 * 1000)); // Last 7 days to ensure we get data

      const params = {
        contractId: this.contractId,
        live: false, // Use historical data instead of live
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        unit: BAR_UNITS.SECOND, // Use seconds instead of minutes
        unitNumber: 2, // 2-second bars
        limit: 100, // Increase limit to get more data
        includePartialBar: true
      };

      try {
        console.log('Making retrieveBars API call with params:', params);
        const response = await historyService.retrieveBars(params);
        console.log('retrieveBars API response:', response.data);
        
        if (response.data.success && response.data.bars && response.data.bars.length > 0) {
          const bars = response.data.bars;
          
          // Process historical bars
          this.priceHistory = bars.map(bar => ({
            price: bar.c, // Closing price
            timestamp: new Date(bar.t),
            volume: bar.v,
            open: bar.o,
            high: bar.h,
            low: bar.l
          }));

          // Set current price to the latest bar's close
          const latestBar = bars[bars.length - 1];
          this.currentPrice = latestBar.c;
          this.lastBarTime = new Date(latestBar.t);

          console.log(`Loaded ${bars.length} historical bars from API, current price: ${this.currentPrice}`);
          
          // Notify subscribers with initial data
          this.notifySubscribers({
            type: 'INITIAL_DATA',
            price: this.currentPrice,
            timestamp: this.lastBarTime,
            history: this.priceHistory
          });
          return;
        } else {
          console.error('retrieveBars API failed:', {
            success: response.data.success,
            errorCode: response.data.errorCode,
            errorMessage: response.data.errorMessage,
            barsLength: response.data.bars ? response.data.bars.length : 'no bars array'
          });
          
          // Try with different parameters if the first attempt failed
          if (response.data.errorCode === 1) { // ContractNotFound
            console.log('Trying with longer time range...');
            return await this.tryAlternativeParams();
          }
          
          throw new Error(response.data.errorMessage || 'No bars returned from API');
        }
      } catch (apiError) {
        console.error('API call failed with error:', apiError);
        console.error('❌ PRODUCTION MODE: Market data API failed - cannot continue without real data');
        throw new Error(`Market data API failed: ${apiError.message}`);
      }
    } catch (error) {
      console.error('❌ PRODUCTION MODE: Error getting initial market data - cannot continue without real data');
      throw new Error(`Failed to get initial market data: ${error.message}`);
    }
  }

  /**
   * Generate simulated initial data when API is not available
   */
  generateSimulatedInitialData() {
    console.log('Generating simulated market data...');
    
    // Create simulated historical data
    const now = new Date();
    const basePrice = 17000; // Base price for MNQ
    const volatility = 2.0; // Price volatility
    
    this.priceHistory = [];
    let currentPrice = basePrice;
    
    // Generate 30 minutes of historical data (1-minute bars)
    for (let i = 29; i >= 0; i--) {
      const timestamp = new Date(now.getTime() - (i * 60 * 1000));
      
      // Generate realistic price movement
      const change = (Math.random() - 0.5) * volatility;
      currentPrice += change;
      
      // Round to tick size
      currentPrice = Math.round(currentPrice * 4) / 4;
      
      // Generate OHLC data
      const open = currentPrice;
      const close = currentPrice + (Math.random() - 0.5) * 0.5;
      const high = Math.max(open, close) + Math.random() * 0.5;
      const low = Math.min(open, close) - Math.random() * 0.5;
      const volume = Math.floor(Math.random() * 100) + 50;
      
      this.priceHistory.push({
        price: close,
        timestamp,
        volume,
        open,
        high,
        low
      });
      
      currentPrice = close;
    }
    
    // Set current price and time
    this.currentPrice = currentPrice;
    this.lastBarTime = now;
    
    console.log(`Generated ${this.priceHistory.length} simulated bars, current price: ${this.currentPrice}`);
    
    // Notify subscribers with initial simulated data
    this.notifySubscribers({
      type: 'INITIAL_DATA',
      price: this.currentPrice,
      timestamp: this.lastBarTime,
      history: this.priceHistory,
      isSimulated: true
    });
  }

  /**
   * Fetch the latest bar data
   */
  async fetchLatestBar() {
    try {
      // Try to fetch from API first
      try {
        const endTime = new Date();
        const startTime = new Date(endTime.getTime() - (2 * 60 * 1000)); // Last 2 minutes for updates

        const params = {
          contractId: this.contractId,
          live: false, // Use historical data instead of live
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          unit: BAR_UNITS.SECOND, // Use seconds instead of minutes
          unitNumber: 2, // 2-second bars
          limit: 10,
          includePartialBar: true
        };

        console.log('Fetching latest bars with params:', params);
        const response = await historyService.retrieveBars(params);
        console.log('Latest bars API response:', response.data);
        
        if (response.data.success && response.data.bars && response.data.bars.length > 0) {
          const bars = response.data.bars;
          const latestBar = bars[bars.length - 1];
          const barTime = new Date(latestBar.t);

          // Check if this is a new bar or updated bar
          const isNewBar = !this.lastBarTime || barTime.getTime() !== this.lastBarTime.getTime();
          
          // Update current price
          const newPrice = latestBar.c;
          const priceChanged = newPrice !== this.currentPrice;
          
          if (priceChanged) {
            this.currentPrice = newPrice;
            this.lastBarTime = barTime;

            // Add to price history
            const priceData = {
              price: newPrice,
              timestamp: barTime,
              volume: latestBar.v,
              open: latestBar.o,
              high: latestBar.h,
              low: latestBar.l
            };

            if (isNewBar) {
              this.priceHistory.push(priceData);
              // Keep only last 100 entries
              if (this.priceHistory.length > 100) {
                this.priceHistory = this.priceHistory.slice(-100);
              }
            } else {
              // Update the last entry (partial bar update)
              this.priceHistory[this.priceHistory.length - 1] = priceData;
            }

            // Notify all subscribers
            this.notifySubscribers({
              type: 'PRICE_UPDATE',
              price: newPrice,
              timestamp: barTime,
              isNewBar,
              barData: priceData,
              history: this.priceHistory.slice(-20)
            });
          }
          return; // Successfully updated from API
        } else {
          console.error('Latest bars API failed:', {
            success: response.data.success,
            errorCode: response.data.errorCode,
            errorMessage: response.data.errorMessage,
            barsLength: response.data.bars ? response.data.bars.length : 'no bars array'
          });
        }
      } catch (apiError) {
        // API failed, cannot continue in production mode
        console.error('Latest bars API call failed with error:', apiError);
        console.error('❌ PRODUCTION MODE: Cannot update market data - API failed');
        throw new Error(`Market data update failed: ${apiError.message}`);
      }
      
    } catch (error) {
      console.error('❌ PRODUCTION MODE: Error fetching latest market data');
      throw error;
    }
  }

  /**
   * Generate simulated price update when API is not available
   */
  generateSimulatedPriceUpdate() {
    if (!this.currentPrice) {
      this.currentPrice = 17000; // Default starting price
    }
    
    // Generate realistic price movement
    const volatility = 0.5;
    const direction = Math.random() > 0.5 ? 1 : -1;
    const moveAmount = Math.random() * volatility;
    
    // Apply trend bias if we have enough history
    let trendBias = 0;
    if (this.priceHistory.length >= 5) {
      const recent = this.priceHistory.slice(-5);
      let totalChange = 0;
      for (let i = 1; i < recent.length; i++) {
        totalChange += recent[i].price - recent[i-1].price;
      }
      // Apply slight momentum bias
      trendBias = totalChange > 0 ? 0.1 : totalChange < 0 ? -0.1 : 0;
    }
    
    // Calculate new price
    let newPrice = this.currentPrice + (direction * moveAmount) + trendBias;
    
    // Round to tick size (0.25)
    newPrice = Math.round(newPrice * 4) / 4;
    
    // Ensure price doesn't drift too far from reasonable range
    const basePrice = 17000;
    const maxDeviation = 100;
    if (Math.abs(newPrice - basePrice) > maxDeviation) {
      // Pull back towards base price
      newPrice = basePrice + (Math.sign(newPrice - basePrice) * maxDeviation * 0.9);
      newPrice = Math.round(newPrice * 4) / 4;
    }
    
    const now = new Date();
    const priceChanged = newPrice !== this.currentPrice;
    
    if (priceChanged) {
      this.currentPrice = newPrice;
      this.lastBarTime = now;
      
      // Generate simulated OHLC data
      const open = this.currentPrice;
      const close = newPrice;
      const high = Math.max(open, close) + Math.random() * 0.25;
      const low = Math.min(open, close) - Math.random() * 0.25;
      const volume = Math.floor(Math.random() * 50) + 25;
      
      const priceData = {
        price: newPrice,
        timestamp: now,
        volume,
        open,
        high,
        low
      };
      
      // Add to price history
      this.priceHistory.push(priceData);
      if (this.priceHistory.length > 100) {
        this.priceHistory = this.priceHistory.slice(-100);
      }
      
      // Notify all subscribers
      this.notifySubscribers({
        type: 'PRICE_UPDATE',
        price: newPrice,
        timestamp: now,
        isNewBar: true,
        barData: priceData,
        history: this.priceHistory.slice(-20),
        isSimulated: true
      });
    }
  }

  /**
   * Notify all subscribers with market data
   */
  notifySubscribers(data) {
    this.subscribers.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error('Error in market data subscriber callback:', error);
      }
    });
  }

  /**
   * Get current market price
   */
  getCurrentPrice() {
    return this.currentPrice;
  }

  /**
   * Get price history
   */
  getPriceHistory() {
    return this.priceHistory.slice();
  }

  /**
   * Check if the service is running
   */
  isActive() {
    return this.isRunning;
  }
}

// Export a singleton instance
export const marketDataService = new MarketDataService();
export default marketDataService;
