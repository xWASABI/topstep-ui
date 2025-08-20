import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import MainTemplate from '../components/templates/MainTemplate';
import Header from '../components/molecules/Header';
import Button from '../components/atoms/Button';
import Card from '../components/atoms/Card';
import Typography from '../components/atoms/Typography';
import { useAuth } from '../context/AuthContext';
import { usePrivacy } from '../context/PrivacyContext';
import { accountService, contractService } from '../services/api';
import { tradingBot } from '../services/tradingBot';
import { THEME, CONTRACTS } from '../constants';

// Dashboard layout
const DashboardLayout = styled.div`
  display: grid;
  grid-template-columns: 1fr 350px;
  gap: 1.5rem;
  margin-top: 1.5rem;
  
  @media (max-width: ${THEME.BREAKPOINTS.MD}) {
    grid-template-columns: 1fr;
  }
`;

// Main content area
const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

// Sidebar for account info
const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

// Strategy section
const StrategySection = styled(Card)`
  padding: 1.5rem;
`;

// Control section with bot controls
const ControlSection = styled(Card)`
  padding: 1.5rem;
`;

// Performance metrics section
const PerformanceSection = styled(Card)`
  padding: 1.5rem;
`;

// Recent trades/orders section
const TradesSection = styled(Card)`
  padding: 1.5rem;
`;

// Account summary card
const AccountSummaryCard = styled(Card)`
  padding: 1.5rem;
`;

// Account selector at the top
const AccountSelector = styled.div`
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
`;

// Select dropdown styling
const Select = styled.select`
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: 1px solid ${THEME.COLORS.BORDER};
  background-color: ${THEME.COLORS.INPUT_BG};
  color: ${THEME.COLORS.TEXT};
  font-size: 1rem;
  min-width: 200px;
  
  &:focus {
    outline: none;
    border-color: ${THEME.COLORS.PRIMARY};
    box-shadow: 0 0 0 2px ${THEME.COLORS.PRIMARY}30;
  }
  
  option {
    background-color: ${THEME.COLORS.DARK};
    color: ${THEME.COLORS.TEXT};
  }
`;

// Form input styling
const Input = styled.input`
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: 1px solid ${THEME.COLORS.BORDER};
  background-color: ${THEME.COLORS.INPUT_BG};
  color: ${THEME.COLORS.TEXT};
  font-size: 1rem;
  width: 100px;
  
  &:focus {
    outline: none;
    border-color: ${THEME.COLORS.PRIMARY};
    box-shadow: 0 0 0 2px ${THEME.COLORS.PRIMARY}30;
  }
`;

// Form field container
const FormField = styled.div`
  margin-bottom: 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem;
  background-color: ${THEME.COLORS.INPUT_BG};
  border-radius: 6px;
  border: 1px solid ${THEME.COLORS.BORDER};
  
  label {
    font-weight: 500;
    margin-right: 1rem;
    font-size: 0.95rem;
    color: ${THEME.COLORS.TEXT};
    min-width: 120px;
  }
  
  input, select {
    min-height: 32px;
    font-size: 0.9rem;
  }
`;

// Stats within the performance section
const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-top: 1rem;
`;

// Individual stat item
const StatItem = styled.div`
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  background-color: ${THEME.COLORS.INPUT_BG};
  border-radius: 4px;
  border: 1px solid ${THEME.COLORS.BORDER};
`;

// Status indicator dot
const StatusDot = styled.div`
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: ${props => props.active ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER};
  box-shadow: 0 0 5px ${props => props.active ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER};
`;

// Trade list styling
const TradeList = styled.div`
  margin-top: 1rem;
`;

// Individual trade item
const TradeItem = styled.div`
  padding: 0.75rem 0;
  border-bottom: 1px solid ${THEME.COLORS.BORDER};
  display: flex;
  justify-content: space-between;
  
  &:last-child {
    border-bottom: none;
  }
`;

// Strategy list styling
const StrategyList = styled.div`
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  
  @media (max-width: ${THEME.BREAKPOINTS.SM}) {
    grid-template-columns: 1fr;
  }
`;

// Strategy card
const StrategyCard = styled.div`
  padding: 1rem;
  border: 1px solid ${THEME.COLORS.BORDER};
  border-radius: 4px;
  background-color: ${THEME.COLORS.INPUT_BG};
  cursor: pointer;
  transition: all 0.2s ease;
  
  ${props => props.selected && `
    border-color: ${THEME.COLORS.PRIMARY};
    background-color: ${THEME.COLORS.PRIMARY}20;
    box-shadow: 0 0 0 2px ${THEME.COLORS.PRIMARY}30;
  `}
  
  &:hover {
    border-color: ${THEME.COLORS.PRIMARY};
    background-color: ${THEME.COLORS.HOVER};
  }
`;

// Account info item
const AccountInfo = styled.div`
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid ${THEME.COLORS.BORDER};
  
  &:last-child {
    border-bottom: none;
  }
`;

// Parameter container
const ParameterContainer = styled.div`
  margin-top: 1rem; 
  padding: 0.75rem; 
  background-color: ${THEME.COLORS.INPUT_BG}; 
  border-radius: 4px;
  border: 1px solid ${THEME.COLORS.BORDER};
`;

// Privacy icon button
const PrivacyIconButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 4px;
  color: ${THEME.COLORS.SECONDARY};
  transition: all 0.2s ease;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    background-color: ${THEME.COLORS.INPUT_BG};
    color: ${THEME.COLORS.PRIMARY};
  }
`;

// Error message container
const ErrorMessage = styled.div`
  padding: 0.5rem 0.75rem;
  margin: 0.5rem 0;
  background-color: ${THEME.COLORS.DANGER}15;
  border-left: 4px solid ${THEME.COLORS.DANGER};
  border-radius: 4px;
`;

const Dashboard = () => {
  const { user, logout } = useAuth();
  const { isPrivacyMode, togglePrivacyMode } = usePrivacy();
  
  // Helper function to mask account numbers for privacy
  const maskAccountInfo = (text) => {
    if (!isPrivacyMode || !text) return text;
    
    // For usernames and account names, show first 2 characters and mask the rest
    if (text.length <= 2) {
      return '*'.repeat(text.length);
    } else if (text.length <= 4) {
      return text.charAt(0) + '*'.repeat(text.length - 1);
    } else {
      return text.substring(0, 2) + '*'.repeat(text.length - 2);
    }
  };
  
  const [accounts, setAccounts] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [selectedContract, setSelectedContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Bot-specific states
  const [selectedStrategy, setSelectedStrategy] = useState('scalping');
  const [isBotRunning, setIsBotRunning] = useState(false);
  
  // Real trading state from trading bot
  const [botStatus, setBotStatus] = useState({
    currentPosition: null,
    currentPrice: 0,
    marketDirection: null,
    stats: {
      totalTrades: 0,
      winningTrades: 0,
      losingTrades: 0,
      totalPnL: 0,
      consecutiveLosses: 0
    },
    tradeHistory: []
  });
  
  // Trading strategy parameters
  const [strategyParams, setStrategyParams] = useState({
    scalping: {
      ticksToProfit: 3,
      ticksToLoss: 5,
      tradeSize: 1,
      consecutiveLossLimit: 3,
      timeBetweenTrades: 5, // Reduced from 10 to 5 seconds
      trendStrengthThreshold: 0.1, // Reduced from 0.6 to 0.1 for more sensitivity
      volatilityFactor: 0.5,
      enableTrailingStop: true,
      partialProfitTicks: 2,
      partialProfitSize: 0.5,
      maxTradeTimeSeconds: 60,
      useBreakEvenStop: true,
      entryConfirmation: 'momentum'
    }
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch accounts
        const accountsResponse = await accountService.searchAccounts(true);
        if (accountsResponse.data.success) {
          const fetchedAccounts = accountsResponse.data.accounts || [];
          
          // Debug the accounts data structure
          console.log('Fetched accounts:', fetchedAccounts);
          
          // Ensure each account has an id property
          const validatedAccounts = fetchedAccounts.map(account => {
            // If the account doesn't have an id property but has another identifier,
            // add the id property
            if (!account.id && account._id) {
              return { ...account, id: account._id };
            }
            return account;
          });
          
          setAccounts(validatedAccounts);
          
          // Select the first account by default
          if (validatedAccounts.length > 0) {
            console.log('Setting default selected account:', validatedAccounts[0]);
            setSelectedAccount(validatedAccounts[0]);
          }
        } else {
          setError(accountsResponse.data.errorMessage || 'Failed to fetch accounts');
        }
        
        // Fetch contracts from API or use predefined contracts
        try {
          const contractsResponse = await contractService.getAvailableContracts(true);
          if (contractsResponse.data.success) {
            const fetchedContracts = contractsResponse.data.contracts || [];
            
            // Debug contracts data
            console.log('Fetched contracts from API:', fetchedContracts);
            
            // Check if required contracts are in the API response
            const mnqContract = fetchedContracts.find(c => c.id === CONTRACTS.MNQ_U25.id);
            
            if (fetchedContracts.length > 0) {
              // If MNQ_U25 exists in the API response, use all API contracts
              setContracts(fetchedContracts);
              
              // Select MNQ_U25 by default if available, otherwise select first contract
              setSelectedContract(mnqContract || fetchedContracts[0]);
            } else {
              // If API returned empty array, use our predefined contracts
              setupPresetContracts();
            }
          } else {
            // If API call was not successful, use our predefined contracts
            setupPresetContracts();
          }
        } catch (err) {
          console.warn('Contract service not available or failed:', err);
          setupPresetContracts();
        }
        
        // Helper function to set up predefined contracts from constants
        function setupPresetContracts() {
          // Use the contracts defined in constants
          const predefinedContracts = Object.values(CONTRACTS);
          console.log('Using predefined contracts:', predefinedContracts);
          
          setContracts(predefinedContracts);
          
          // Select MNQ_U25 as the default contract
          const mnqContract = predefinedContracts.find(c => c.id === CONTRACTS.MNQ_U25.id);
          setSelectedContract(mnqContract || predefinedContracts[0]);
        }
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Subscribe to trading bot updates
  useEffect(() => {
    const unsubscribe = tradingBot.subscribe((event) => {
      console.log('Bot event:', event);
      
      switch (event.type) {
        case 'BOT_STARTED':
          setIsBotRunning(true);
          break;
          
        case 'BOT_STOPPED':
          setIsBotRunning(false);
          break;
          
        case 'BOT_ERROR':
          setIsBotRunning(true); // Bot is still running in simulation mode
          setError(event.message || event.error);
          break;
          
        case 'PRICE_UPDATE':
          setBotStatus(prev => ({
            ...prev,
            currentPrice: event.price,
            marketDirection: event.marketDirection
          }));
          break;
          
        case 'POSITION_ENTERED':
          setBotStatus(prev => ({
            ...prev,
            currentPosition: event.position
          }));
          break;
          
        case 'POSITION_EXITED':
          setBotStatus(prev => ({
            ...prev,
            currentPosition: null,
            tradeHistory: [event.trade, ...prev.tradeHistory.slice(0, 9)]
          }));
          break;
          
        case 'EMERGENCY_STOP':
          setIsBotRunning(false);
          setError('Emergency stop activated');
          break;
          
        default:
          break;
      }
    });

    // Get initial bot status
    const status = tradingBot.getStatus();
    setBotStatus(status);
    setIsBotRunning(status.isRunning);

    return unsubscribe;
  }, []);
  
  // Start the real trading bot
  const handleStartBot = async () => {
    if (!selectedAccount) {
      setError('Please select an account to start trading');
      return;
    }
    
    if (!selectedContract) {
      setError('Please select a contract to trade');
      return;
    }
    
    try {
      setError(null);
      
      const config = {
        accountId: selectedAccount.id,
        contractId: selectedContract.id,
        contract: selectedContract,
        strategy: strategyParams.scalping
      };
      
      await tradingBot.start(config);
      console.log('Trading bot started with config:', config);
      
    } catch (error) {
      console.error('Error starting bot:', error);
      // Don't set error here, let the bot handle it and continue in simulation mode
      console.log('Bot will attempt to continue in simulation mode');
    }
  };
  
  // Stop the real trading bot
  const handleStopBot = async () => {
    try {
      await tradingBot.stop();
      console.log('Trading bot stopped');
    } catch (error) {
      console.error('Error stopping bot:', error);
      setError(error.message);
    }
  };

  // Emergency stop
  const handleEmergencyStop = async () => {
    try {
      await tradingBot.emergencyStop();
      console.log('Emergency stop completed');
    } catch (error) {
      console.error('Error during emergency stop:', error);
      setError(error.message);
    }
  };

  const handleLogout = () => {
    logout();
  };
  
  // Handle account selection change
  const handleAccountChange = (e) => {
    const selectedId = e.target.value;
    
    console.log('Account selection changed. Selected ID:', selectedId);
    
    // If empty selection, set to null
    if (!selectedId) {
      setSelectedAccount(null);
      console.log('Account cleared - setting to null');
      return;
    }
    
    // Find the complete account object by ID
    // Use string comparison to ensure numeric IDs are properly matched
    const account = accounts.find(acc => String(acc.id) === String(selectedId));
    
    if (!account) {
      console.error('Could not find account with ID:', selectedId);
      console.log('Available accounts:', accounts);
      return;
    }
    
    // Update the selected account with the full account object
    console.log('Setting selected account to:', account);
    setSelectedAccount(account);
  };
  
  // Handle contract selection change
  const handleContractChange = (e) => {
    const selectedId = e.target.value;
    
    // If empty selection, set to null
    if (!selectedId) {
      setSelectedContract(null);
      console.log('Contract changed: No contract selected');
      return;
    }
    
    // Find the complete contract object by ID
    // Use string comparison to ensure numeric IDs are properly matched
    const contract = contracts.find(c => String(c.id) === String(selectedId));
    
    if (!contract) {
      console.error('Could not find contract with ID:', selectedId);
      console.log('Available contracts:', contracts);
      return;
    }
    
    // Update the selected contract with the full contract object
    console.log('Setting selected contract to:', contract);
    setSelectedContract(contract);
  };
  
  // Handle strategy selection
  const handleStrategySelect = (strategy) => {
    setSelectedStrategy(strategy);
  };
  
  // Handle parameter change
  const handleParamChange = (strategy, param, value) => {
    setStrategyParams(prev => ({
      ...prev,
      [strategy]: {
        ...prev[strategy],
        [param]: Number(value)
      }
    }));
  };

  const renderHeader = () => (
    <Header title="Topstep Trading Bot">
      <Typography variant="body1">
        Welcome, {maskAccountInfo(user?.userName)}
      </Typography>
      <PrivacyIconButton
        onClick={togglePrivacyMode}
        title={isPrivacyMode ? "Show account details" : "Hide account details"}
      >
        {isPrivacyMode ? <FaEyeSlash /> : <FaEye />}
      </PrivacyIconButton>
      <Button variant="secondary" onClick={handleLogout}>
        Logout
      </Button>
    </Header>
  );
  
  // Handle checkbox parameter change
  const handleCheckboxParamChange = (strategy, param, checked) => {
    setStrategyParams(prev => ({
      ...prev,
      [strategy]: {
        ...prev[strategy],
        [param]: checked
      }
    }));
  };
  
  // Handle select parameter change
  const handleSelectParamChange = (strategy, param, value) => {
    setStrategyParams(prev => ({
      ...prev,
      [strategy]: {
        ...prev[strategy],
        [param]: value
      }
    }));
  };

  // Render strategy parameters for scalping
  const renderStrategyParams = () => {
    return (
      <div>
        <div style={{ 
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '1rem'
        }}>
          <Typography variant="body2" fontWeight={600} color={THEME.COLORS.SECONDARY}>Price Targets</Typography>
          <Typography variant="body2" fontWeight={600} color={THEME.COLORS.SECONDARY}>Position Management</Typography>
        </div>
        
        {/* Two-column layout for parameters */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Left column - Price Targets */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <FormField>
              <label>Ticks to Profit:</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.ticksToProfit}
                onChange={(e) => handleParamChange('scalping', 'ticksToProfit', e.target.value)}
                min="1"
                max="10"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField>
              <label>Ticks to Loss:</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.ticksToLoss}
                onChange={(e) => handleParamChange('scalping', 'ticksToLoss', e.target.value)}
                min="2"
                max="15"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField>
              <label>Partial TP (ticks):</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.partialProfitTicks}
                onChange={(e) => handleParamChange('scalping', 'partialProfitTicks', e.target.value)}
                min="1"
                max="5"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField>
              <label>Partial Size (%):</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.partialProfitSize * 100}
                onChange={(e) => handleParamChange('scalping', 'partialProfitSize', e.target.value / 100)}
                min="10"
                max="90"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '0.75rem' }}>
              <label style={{ margin: 0, minWidth: '120px' }}>Breakeven Stop:</label>
              <input 
                type="checkbox" 
                checked={strategyParams.scalping.useBreakEvenStop}
                onChange={(e) => handleCheckboxParamChange('scalping', 'useBreakEvenStop', e.target.checked)}
                disabled={isBotRunning}
                style={{ width: '18px', height: '18px', marginLeft: '5px' }}
              />
            </FormField>
          </div>
          
          {/* Right column - Position Management */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <FormField>
              <label>Trade Size:</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.tradeSize}
                onChange={(e) => handleParamChange('scalping', 'tradeSize', e.target.value)}
                min="1"
                max="10"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField>
              <label>Loss Limit:</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.consecutiveLossLimit}
                onChange={(e) => handleParamChange('scalping', 'consecutiveLossLimit', e.target.value)}
                min="1"
                max="10"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField>
              <label>Max Time (sec):</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.maxTradeTimeSeconds}
                onChange={(e) => handleParamChange('scalping', 'maxTradeTimeSeconds', e.target.value)}
                min="10"
                max="300"
                disabled={isBotRunning}
                style={{ width: '80px', height: '32px' }}
              />
            </FormField>
            
            <FormField>
              <label>Cooldown (sec):</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.timeBetweenTrades}
                onChange={(e) => handleParamChange('scalping', 'timeBetweenTrades', e.target.value)}
                min="1"
                max="60"
                disabled={isBotRunning}
                style={{ width: '60px' }}
              />
            </FormField>
            
            <FormField style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <label style={{ margin: 0 }}>Trailing Stop:</label>
              <input 
                type="checkbox" 
                checked={strategyParams.scalping.enableTrailingStop}
                onChange={(e) => handleCheckboxParamChange('scalping', 'enableTrailingStop', e.target.checked)}
                disabled={isBotRunning}
                style={{ width: 'auto', marginLeft: '5px' }}
              />
            </FormField>
          </div>
        </div>
        
        <div style={{ 
          marginTop: '0.75rem',
          padding: '0.5rem 0',
          borderTop: `1px solid ${THEME.COLORS.BORDER}`
        }}>
          <Typography variant="body2" fontWeight={600} color={THEME.COLORS.SECONDARY}>Entry Settings</Typography>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(2, 1fr)', 
            gap: '0.75rem',
            marginTop: '0.5rem' 
          }}>
            <FormField>
              <label>Trend Threshold:</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.trendStrengthThreshold}
                onChange={(e) => handleParamChange('scalping', 'trendStrengthThreshold', e.target.value)}
                min="0.1"
                max="0.9"
                step="0.1"
                disabled={isBotRunning}
                style={{ width: '60px' }}
              />
            </FormField>
            
            <FormField>
              <label>Volatility:</label>
              <Input 
                type="number" 
                value={strategyParams.scalping.volatilityFactor}
                onChange={(e) => handleParamChange('scalping', 'volatilityFactor', e.target.value)}
                min="0.1"
                max="1"
                step="0.1"
                disabled={isBotRunning}
                style={{ width: '60px' }}
              />
            </FormField>
            
            <FormField>
              <label>Entry Confirm:</label>
              <select
                value={strategyParams.scalping.entryConfirmation}
                onChange={(e) => handleSelectParamChange('scalping', 'entryConfirmation', e.target.value)}
                disabled={isBotRunning}
                style={{ 
                  width: '90px',
                  padding: '0.35rem',
                  borderRadius: '4px',
                  border: `1px solid ${THEME.COLORS.BORDER}`,
                  backgroundColor: THEME.COLORS.INPUT_BG,
                  color: THEME.COLORS.TEXT
                }}
              >
                <option value="momentum">Momentum</option>
                <option value="volume">Volume</option>
                <option value="both">Both</option>
              </select>
            </FormField>
          </div>
        </div>
      </div>
    );
  };

  return (
    <MainTemplate header={renderHeader()}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h3">Trading Bot</Typography>
        
        {/* Top-level controls */}
        {!loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              height: '36px',
              padding: '0 0.75rem',
              backgroundColor: THEME.COLORS.CARD_BG,
              border: `1px solid ${THEME.COLORS.BORDER}`,
              borderRadius: THEME.BORDER_RADIUS.DEFAULT
            }}>
              <StatusDot active={isBotRunning} />
              <Typography 
                variant="body1" 
                style={{ 
                  marginLeft: '0.5rem',
                  fontWeight: 500,
                  color: isBotRunning ? THEME.COLORS.SUCCESS : THEME.COLORS.SECONDARY
                }}
              >
                {isBotRunning ? 'Running' : 'Stopped'}
              </Typography>
            </div>
            
            <div>
              {!isBotRunning ? (
                <Button 
                  variant="primary" 
                  onClick={handleStartBot}
                  disabled={!selectedAccount || !selectedContract}
                >
                  Start Bot
                </Button>
              ) : (
                <Button 
                  variant="danger" 
                  onClick={handleStopBot}
                >
                  Stop Bot
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
      
      {error && (
        <ErrorMessage>
          <Typography color={THEME.COLORS.DANGER}>{error}</Typography>
        </ErrorMessage>
      )}
      
      {loading ? (
        <Typography margin="2rem 0">Loading data...</Typography>
      ) : (
        <DashboardLayout>
          <MainContent>
            {/* Integrated Configuration Panel */}
            <Card>
              <div style={{ padding: '1.5rem' }}>
                <Typography variant="h5" margin="0 0 1.5rem">Trading Settings</Typography>
                
                {/* Account and Contract selectors in a compact row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY} margin="0 0 0.5rem">Account</Typography>
                    <Select 
                      value={selectedAccount?.id || ''}
                      onChange={handleAccountChange}
                      disabled={isBotRunning}
                      style={{ width: '100%', height: '40px', fontSize: '0.9rem' }}
                    >
                      <option value="">Select Account</option>
                      {accounts.map((account, index) => {
                        // Ensure account has an id, if not use index as fallback
                        const accountId = account.id || `temp-${index}`;
                        const displayName = account.name || `Account ${index + 1}`;
                        const maskedName = maskAccountInfo(displayName);
                        const displayBalance = account.balance?.toLocaleString() || 0;
                        
                        console.log(`Rendering account option: id=${accountId}, name=${displayName}`);
                        
                        return (
                          <option key={accountId} value={accountId}>
                            {isPrivacyMode ? maskedName : `${displayName} ($${displayBalance})`}
                          </option>
                        );
                      })}
                    </Select>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY} margin="0 0 0.5rem">Contract</Typography>
                    <Select 
                      value={selectedContract?.id || ''}
                      onChange={handleContractChange}
                      disabled={isBotRunning}
                      style={{ width: '100%', height: '40px', fontSize: '0.9rem' }}
                    >
                      <option value="">Select Contract</option>
                      {contracts.map((contract, index) => {
                        const contractId = contract.id || `contract-${index}`;
                        const displayName = contract.name || `Contract ${index + 1}`;
                        const displayDescription = contract.description ? ` - ${contract.description.split(' ')[0]}` : '';
                        
                        return (
                          <option key={contractId} value={contractId}>
                            {displayName}{displayDescription}
                          </option>
                        );
                      })}
                    </Select>
                  </div>
                </div>
                
                {/* Strategy selector */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <Typography variant="body2" color={THEME.COLORS.SECONDARY} margin="0 0 0.5rem">Strategy</Typography>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <Button 
                      variant="primary"
                      size="small"
                      disabled={true}
                      style={{ height: '36px', minWidth: '100px' }}
                    >
                      Scalping
                    </Button>
                    <div style={{ 
                      display: 'inline-flex',
                      alignItems: 'center',
                      height: '36px',
                      padding: '0 12px',
                      backgroundColor: THEME.COLORS.INFO + '20',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      color: THEME.COLORS.INFO,
                      fontWeight: 500
                    }}>
                      High-Frequency
                    </div>
                  </div>
                </div>
                
                {/* Strategy parameters - now moved under strategy */}
                <div>
                  <Typography variant="h5" margin="0 0 1rem">Parameters</Typography>
                  <div>
                    {renderStrategyParams()}
                  </div>
                </div>
              </div>
            </Card>
            
            {/* Performance metrics and trades in a unified card */}
            <Card>
              <div style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="h5">Performance</Typography>
                  {!isPrivacyMode && (
                    <Typography variant="body2" fontWeight={500}>
                      Balance: ${selectedAccount?.balance?.toLocaleString() || 0}
                    </Typography>
                  )}
                </div>
                
                {/* Stats in a single row */}
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                  <StatItem style={{ flex: '1', minWidth: '100px' }}>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                      Trades
                    </Typography>
                    <Typography variant="h5" margin="0.1rem 0 0">
                      {botStatus.stats.totalTrades}
                    </Typography>
                  </StatItem>
                  
                  <StatItem style={{ flex: '1', minWidth: '100px' }}>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                      Win Rate
                    </Typography>
                    <Typography variant="h5" margin="0.1rem 0 0">
                      {botStatus.stats.totalTrades > 0 ? Math.round((botStatus.stats.winningTrades / botStatus.stats.totalTrades) * 100) : 0}%
                    </Typography>
                  </StatItem>
                  
                  <StatItem style={{ flex: '1', minWidth: '100px' }}>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                      P&L
                    </Typography>
                    <Typography 
                      variant="h5" 
                      margin="0.1rem 0 0"
                      color={botStatus.stats.totalPnL >= 0 ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER}
                    >
                      ${botStatus.stats.totalPnL.toLocaleString()}
                    </Typography>
                  </StatItem>
                  
                  <StatItem style={{ flex: '1', minWidth: '100px' }}>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                      Consecutive Losses
                    </Typography>
                    <Typography 
                      variant="h5" 
                      margin="0.1rem 0 0"
                      color={botStatus.stats.consecutiveLosses > 0 ? THEME.COLORS.WARNING : THEME.COLORS.TEXT}
                    >
                      {botStatus.stats.consecutiveLosses}
                    </Typography>
                  </StatItem>
                </div>
                
                {/* Recent trades */}
                <Typography variant="h5" margin="1rem 0 0.5rem">Recent Trades</Typography>
                <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                  <TradeList>
                    {botStatus.tradeHistory.length > 0 ? (
                      botStatus.tradeHistory.map((trade) => (
                        <TradeItem key={trade.id}>
                          <div>
                            <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                              {trade.exitTime.toLocaleTimeString()}
                            </Typography>
                            <Typography variant="body1">
                              {trade.direction} {selectedContract?.name || 'Contract'} ({trade.size})
                            </Typography>
                            <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                              {trade.reason}
                            </Typography>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <Typography 
                              variant="body1" 
                              fontWeight={500}
                              color={trade.isWin ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER}
                            >
                              {trade.pnl > 0 ? '+' : ''}${Math.abs(trade.pnl).toLocaleString()}
                            </Typography>
                            <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                              {trade.entryPrice} → {trade.exitPrice}
                            </Typography>
                          </div>
                        </TradeItem>
                      ))
                    ) : (
                      <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                        No trades yet. Start the bot to begin trading.
                      </Typography>
                    )}
                  </TradeList>
                </div>
              </div>
            </Card>
          </MainContent>
          
          <Sidebar>
            {/* Account Summary with collapsed info - always shown */}
            <AccountSummaryCard>
              {!selectedAccount ? (
                <div style={{ padding: '1rem', textAlign: 'center' }}>
                  <Typography variant="body1">No account selected</Typography>
                  <Typography variant="body2" color={THEME.COLORS.SECONDARY} margin="0.5rem 0 0">
                    Please select an account from the dropdown above
                  </Typography>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h5">{maskAccountInfo(selectedAccount?.name)}</Typography>
                    <div style={{ 
                      padding: '0.25rem 0.5rem', 
                      borderRadius: '4px', 
                      backgroundColor: selectedAccount?.canTrade ? `${THEME.COLORS.SUCCESS}20` : `${THEME.COLORS.SECONDARY}20`,
                      color: selectedAccount?.canTrade ? THEME.COLORS.SUCCESS : THEME.COLORS.SECONDARY,
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}>
                      {selectedAccount?.canTrade ? 'Active' : 'Inactive'}
                    </div>
                  </div>
                  
                  {!isPrivacyMode ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginTop: '0.75rem' }}>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Balance</Typography>
                        <Typography variant="body1" fontWeight={500}>
                          ${selectedAccount?.balance?.toLocaleString() || 0}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Daily P&L</Typography>
                        <Typography 
                          variant="body1" 
                          fontWeight={500}
                          color={(selectedAccount?.dailyPnl || 0) >= 0 ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER}
                        >
                          ${selectedAccount?.dailyPnl?.toLocaleString() || 0}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Overall P&L</Typography>
                        <Typography 
                          variant="body1" 
                          fontWeight={500}
                          color={(selectedAccount?.overallPnl || 0) >= 0 ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER}
                        >
                          ${selectedAccount?.overallPnl?.toLocaleString() || 0}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Loss Limit</Typography>
                        <Typography variant="body1" fontWeight={500}>
                          ${selectedAccount?.dailyLossLimit?.toLocaleString() || 0}
                        </Typography>
                      </div>
                    </div>
                  ) : (
                    <div style={{ marginTop: '0.75rem', padding: '1rem', textAlign: 'center', backgroundColor: THEME.COLORS.INPUT_BG, borderRadius: '4px' }}>
                      <Typography variant="body2" color={THEME.COLORS.SECONDARY}>
                        💰 Account details hidden for privacy
                      </Typography>
                      <Typography variant="body2" color={THEME.COLORS.SECONDARY} style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>
                        Click the eye icon to show details
                      </Typography>
                    </div>
                  )}
                </>
              )}
            </AccountSummaryCard>
            
            {/* Strategy Info and Market Data */}
            <Card>
              <div style={{ padding: '1rem' }}>
                <Typography variant="h5">Scalping Strategy</Typography>
                
                <div style={{ marginTop: '0.75rem' }}>
                  <Typography variant="body1" fontWeight={500}>High-Frequency Scalping</Typography>
                  <Typography variant="body2" margin="0.25rem 0 0.5rem">
                    Fast-paced trades with tight stops and quick profit targets, leveraging small price movements.
                  </Typography>
                </div>
                
                {/* Current Market Data */}
                <Typography variant="h5" margin="1rem 0 0.5rem">Market Data</Typography>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Current Price</Typography>
                    <Typography variant="body1" fontWeight={500}>
                      ${botStatus.currentPrice.toFixed(2)}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Market Direction</Typography>
                    <Typography 
                      variant="body1" 
                      fontWeight={500}
                      color={botStatus.marketDirection === 'up' ? THEME.COLORS.SUCCESS : 
                             botStatus.marketDirection === 'down' ? THEME.COLORS.DANGER : 
                             THEME.COLORS.TEXT}
                    >
                      {botStatus.marketDirection === 'up' ? '↑ Bullish' : 
                       botStatus.marketDirection === 'down' ? '↓ Bearish' : 
                       'Neutral'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Data Source</Typography>
                    <Typography variant="body1" fontWeight={500} color={isBotRunning ? THEME.COLORS.INFO : THEME.COLORS.SECONDARY}>
                      {isBotRunning ? 'Live API' : 'API Ready'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Update Rate</Typography>
                    <Typography variant="body1" fontWeight={500}>
                      2 sec
                    </Typography>
                  </div>
                </div>
                
                {/* Current Position Info */}
                <Typography variant="h5" margin="1rem 0 0.5rem">Position</Typography>
                {!botStatus.currentPosition ? (
                  <div style={{ padding: '0.5rem', backgroundColor: THEME.COLORS.CARD_BG, borderRadius: '4px', border: `1px dashed ${THEME.COLORS.BORDER}` }}>
                    <Typography variant="body2" align="center" color={THEME.COLORS.SECONDARY}>
                      No active position
                    </Typography>
                  </div>
                ) : (
                  <div style={{ 
                    padding: '0.75rem',
                    backgroundColor: botStatus.currentPosition.direction === 'BUY' ? `${THEME.COLORS.SUCCESS}15` : `${THEME.COLORS.DANGER}15`,
                    borderRadius: '4px',
                    border: `1px solid ${botStatus.currentPosition.direction === 'BUY' ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER}20`
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Direction</Typography>
                        <Typography 
                          variant="body1" 
                          fontWeight={600}
                          color={botStatus.currentPosition.direction === 'BUY' ? THEME.COLORS.SUCCESS : THEME.COLORS.DANGER}
                        >
                          {botStatus.currentPosition.direction} {botStatus.currentPosition.size}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Entry Price</Typography>
                        <Typography variant="body1" fontWeight={500}>
                          ${botStatus.currentPosition.entryPrice.toFixed(2)}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Stop Loss</Typography>
                        <Typography 
                          variant="body1" 
                          fontWeight={500} 
                          color={THEME.COLORS.DANGER}
                        >
                          ${botStatus.currentPosition.stopLossPrice.toFixed(2)}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Take Profit</Typography>
                        <Typography variant="body1" fontWeight={500} color={THEME.COLORS.SUCCESS}>
                          ${botStatus.currentPosition.takeProfitPrice.toFixed(2)}
                        </Typography>
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Current P/L</Typography>
                        {(() => {
                          const { direction, entryPrice, size } = botStatus.currentPosition;
                          const tickSize = selectedContract?.tickSize || 0.25;
                          const tickValue = selectedContract?.tickValue || 0.50;
                          
                          const priceDiff = direction === 'BUY' ? 
                            botStatus.currentPrice - entryPrice : 
                            entryPrice - botStatus.currentPrice;
                          
                          const ticks = priceDiff / tickSize;
                          const pnl = Math.round(ticks * tickValue * size);
                          
                          return (
                            <Typography 
                              variant="body1" 
                              fontWeight={600}
                              color={pnl > 0 ? THEME.COLORS.SUCCESS : pnl < 0 ? THEME.COLORS.DANGER : THEME.COLORS.TEXT}
                            >
                              ${pnl}
                            </Typography>
                          );
                        })()}
                      </div>
                      <div>
                        <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Time in Trade</Typography>
                        {(() => {
                          if (!botStatus.currentPosition.entryTime) return <Typography variant="body1">-</Typography>;
                          
                          const timeInMs = Date.now() - botStatus.currentPosition.entryTime;
                          const seconds = Math.floor(timeInMs / 1000);
                          const maxTime = strategyParams.scalping.maxTradeTimeSeconds;
                          
                          return (
                            <Typography 
                              variant="body1" 
                              fontWeight={500}
                              color={seconds > maxTime * 0.8 ? THEME.COLORS.WARNING : THEME.COLORS.TEXT}
                            >
                              {seconds}s
                              {seconds > maxTime * 0.8 && (
                                <span style={{ 
                                  fontSize: '0.75rem', 
                                  marginLeft: '4px',
                                  color: THEME.COLORS.WARNING
                                }}>
                                  (max: {maxTime})
                                </span>
                              )}
                            </Typography>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Risk Management */}
                <Typography variant="h5" margin="1rem 0 0.5rem">Risk Status</Typography>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem' }}>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Consecutive Losses</Typography>
                    <Typography 
                      variant="body1" 
                      fontWeight={500}
                      color={botStatus.stats.consecutiveLosses > 0 ? THEME.COLORS.WARNING : THEME.COLORS.TEXT}
                    >
                      {botStatus.stats.consecutiveLosses} / {strategyParams.scalping.consecutiveLossLimit}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Risk Per Trade</Typography>
                    <Typography variant="body1" fontWeight={500}>
                      {!isPrivacyMode && selectedAccount?.balance ? 
                        `$${(strategyParams.scalping.ticksToLoss * (selectedContract?.tickValue || 0.50) * strategyParams.scalping.tradeSize).toFixed(2)}` : 
                        isPrivacyMode ? '***' : '$0'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Trading Mode</Typography>
                    <Typography variant="body1" fontWeight={500} color={THEME.COLORS.INFO}>
                      Real Trading (Fallback: Simulation)
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY}>Bot Status</Typography>
                    <Typography 
                      variant="body1" 
                      fontWeight={500}
                      color={isBotRunning ? THEME.COLORS.SUCCESS : THEME.COLORS.SECONDARY}
                    >
                      {isBotRunning ? 'Active' : 'Inactive'}
                    </Typography>
                  </div>
                </div>
                
                {/* Emergency stop button */}
                {isBotRunning && (
                  <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: `1px solid ${THEME.COLORS.BORDER}` }}>
                    <Button 
                      variant="danger" 
                      onClick={handleEmergencyStop}
                      style={{ width: '100%' }}
                    >
                      Emergency Stop
                    </Button>
                    <Typography variant="body2" color={THEME.COLORS.SECONDARY} align="center" margin="0.5rem 0 0">
                      Closes all positions and stops the bot immediately
                    </Typography>
                  </div>
                )}
              </div>
            </Card>
          </Sidebar>
        </DashboardLayout>
      )}
    </MainTemplate>
  );
};

export default Dashboard;
