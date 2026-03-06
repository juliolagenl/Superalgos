exports.newAlgorithmicTradingBotModulesExchangeAPI = function (processIndex) {

    let MODULE_NAME = "Exchange API";

    let thisObject = {
        getOrder: getOrder,
        createOrder: createOrder,
        cancelOrder: cancelOrder,
        initialize: initialize,
        finalize: finalize
    };

    let tradingSystem = TS.projects.foundations.globals.processVariables.VARIABLES_BY_PROCESS_INDEX_MAP.get(processIndex).SIMULATION_STATE.tradingSystem
    let exchangeConfig = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.parentNode.parentNode.config
    let exchangeId
    let options = {}
    let exchange
    let sandBox
    let rateLimit = 500
    let limit = 1000 // This is the default value
    let hostname
    let defaultType
    let maxRate
    
    
    /*
    CCXT and its unifiedAPI require a different way to find the pair because now not only spot is supported
    but swaps and futures too.
    Form CCXT
    BTC/USD         -> Could be spot
    BTC/USDT:USDT   -> Swap Linear
    BTC/USDT:BTC    -> Swap Inverse

    This is an issue in SA at the moment, since when saving data there is no distinction in folders

    -> Old code left below for a quick reverse in case of issues

    let baseAsset = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.baseAsset.referenceParent.config.codeName
    let quotedAsset = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.quotedAsset.referenceParent.config.codeName
    const symbol = baseAsset + '/' + quotedAsset
    */
   
    // Following line is left for history purposes 
    // const symbol = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.baseAsset.referenceParent.config.codeName + '/' + TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.quotedAsset.referenceParent.config.codeName
       
    // Here the pair is passed to ccxt using the full codeName of the Market under Exchnage Markets
    const symbol = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.config.codeName

    const ccxt = SA.nodeModules.ccxt

    return thisObject;

    async function initialize() {
        try {
            exchangeId = exchangeConfig.codeName
            sandBox = exchangeConfig.sandBox || false

            if (exchangeConfig.options !== undefined) { options = exchangeConfig.options }
            if (exchangeConfig.maxRate !== undefined) { maxRate = exchangeConfig.maxRate }
            if (exchangeConfig.limit !== undefined) { limit = exchangeConfig.limit }
            if (exchangeConfig.rateLimit !== undefined) { rateLimit = exchangeConfig.rateLimit }
            if (exchangeConfig.hostname !== undefined) { hostname = exchangeConfig.hostname }

            let key, secret, uid, password
            if (TS.projects.foundations.globals.taskConstants.TASK_NODE.keyReference?.referenceParent !== undefined) {
                let ref = TS.projects.foundations.globals.taskConstants.TASK_NODE.keyReference.referenceParent
                key = TS.projects.foundations.utilities.credentialsFunctions.getCredentialValue(ref.config.codeName)
                secret = TS.projects.foundations.utilities.credentialsFunctions.getCredentialValue(ref.config.secret)
                uid = ref.config.uid
                password = ref.config.password
            }

            if (['okex', 'okex3', 'okex5', 'okx'].includes(exchangeId) && !options.brokerId) {
                options.brokerId = 'c77ccd60ec7b4cBC'
            }

            const exchangeClass = ccxt[exchangeId]
            const exchangeConstructorParams = {
                apiKey: key, secret: secret, uid: uid, password: password,
                timeout: 30000, enableRateLimit: true, verbose: false,
                adjustForTimeDifference: true, options: options
            }

            if (rateLimit !== undefined) { exchangeConstructorParams.rateLimit = rateLimit }
            if (hostname !== undefined) { exchangeConstructorParams.hostname = hostname }

            exchange = new exchangeClass(exchangeConstructorParams)
            if (sandBox) { exchange.setSandboxMode(sandBox) }

            /* Production Logic for Futures: Leverage & Margin Mode */
            if (sessionParameters.leverage !== undefined) {
                // CCXT requirements for major exchanges
                if (exchangeId === 'binance') { exchange.options['defaultType'] = 'future' }
                if (exchangeId === 'bybit') { exchange.options['defaultType'] = 'linear' }
                if (exchangeId === 'okx') { exchange.options['defaultType'] = 'swap' }
                if (exchangeId === 'kucoin') { exchange.options['defaultType'] = 'future' }

                let sessionType = TS.projects.foundations.globals.processConstants.CONSTANTS_BY_PROCESS_INDEX_MAP.get(processIndex).SESSION_NODE.type
                if (sessionType === 'Live Trading Session' || sessionType === 'Forward Testing Session') {
                    await exchange.loadMarkets()

                    let leverageValue = sessionParameters.leverage.config.value || 1
                    try {
                        // High-End: Automatic Leverage & Position Mode Sync
                        await exchange.setLeverage(leverageValue, symbol)
                        logInfo(`Leverage set to ${leverageValue} for ${symbol} on ${exchangeId}`)
                    } catch (e) {
                        logError(`Leverage warning: ${e.message}`)
                    }

                    if (sessionParameters.marginType !== undefined) {
                        let marginMode = sessionParameters.marginType.config.value?.toUpperCase() || 'CROSS'
                        try {
                            await exchange.setMarginMode(marginMode, symbol)
                            logInfo(`Margin mode set to ${marginMode} for ${symbol}`)
                        } catch (e) {
                            logError(`Margin mode warning: ${e.message}`)
                        }
                    }

                    if (sessionParameters.positionMode !== undefined) {
                        let isHedgeMode = sessionParameters.positionMode.config.value?.toLowerCase() === 'hedge'
                        try {
                            // Support for Hedge Mode (Binance, Bybit)
                            await exchange.setPositionMode(isHedgeMode, symbol)
                            logInfo(`Position mode set to ${isHedgeMode ? 'Hedge' : 'One-way'} for ${symbol}`)
                        } catch (e) {
                            logError(`Position mode warning: ${e.message}`)
                        }
                    }
                }
            } else {
                await exchange.loadMarkets()
            }
        } catch (err) {
            logError("Initialize Error: " + err.stack)
        }
    }

    function finalize() {
        tradingSystem = undefined
        exchangeId = undefined
        options = undefined
        exchange = undefined
    }

    async function getOrder(tradingSystemOrder, tradingEngineOrder) {

        let orderId = tradingEngineOrder.exchangeId.value
        
        /* Basic Logging */
        logInfo("getOrder -> orderId = " + orderId)
        logInfo("getOrder -> symbol = " + symbol)

        /* Basic Validations */
        if (exchange.has['fetchOrder'] === false) {
            logError("getOrder -> Exchange does not support fetchOrder command.");
            return
        }

        try {
            let order = await exchange.fetchOrder(orderId, symbol)
            logInfo("getOrder -> Response from the Exchange: " + JSON.stringify(order));
            return order
        } catch (err) {
            if (err instanceof ccxt.OrderNotFound || /[0-9a-z]+ NotFound/.test(err.message)) {
                logInfo("getOrder -> NotFound, so order is actually closed.")
                return { status: 'NotFound' }
            }
            handleError(err, "getOrder", tradingSystemOrder)
        }
    }

    async function createOrder(tradingSystemOrder, tradingEngineOrder) {
        let price = tradingEngineOrder.rate.value
        let type, side, amount

        if (exchangeConfig.options?.defaultType === 'inverse') {
            amount = tradingEngineOrder.orderQuotedAsset.size.value
        } else {
            amount = tradingEngineOrder.orderBaseAsset.size.value
        }

        let positionParams = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.config.positionParams || {}
        let orderParams = tradingSystemOrder.config.orderParams || {}
        let params = { ...positionParams, ...orderParams }

        switch (tradingSystemOrder.type) {
            case 'Market Buy Order': type = 'market'; side = 'buy'; break
            case 'Market Sell Order': type = 'market'; side = 'sell'; break
            case 'Limit Buy Order': type = 'limit'; side = 'buy'; break
            case 'Limit Sell Order': type = 'limit'; side = 'sell'; break
        }

        /* Precision Handling for Production (LoadMarkets already called in Init) */
        if (type === 'limit') { price = parseFloat(exchange.priceToPrecision(symbol, price)) }
        amount = parseFloat(exchange.amountToPrecision(symbol, amount))
        if (exchangeId === 'binance' && type === 'market') { price = undefined }

        logInfo(`createOrder -> ${symbol} ${side} ${type} amount=${amount} price=${price}`)

        try {
            let order = await exchange.createOrder(symbol, type, side, amount, price, params)
            logInfo("createOrder -> Success: " + order.id)
            return order.id
        } catch (err) {
            handleError(err, "createOrder", tradingSystemOrder)
        }
    }

    function handleError(err, operation, tradingSystemNode) {
        let exchangeApiKey = TS.projects.foundations.globals.taskConstants.TASK_NODE.keyReference.referenceParent
        let message = 'Exchange Error'
        let reason = err.message

        if (err instanceof ccxt.AuthenticationError) {
            message = 'Invalid API Key or Secret'
        } else if (err instanceof ccxt.InsufficientFunds) {
            message = 'Insufficient Funds'
        } else if (err instanceof ccxt.InvalidOrder) {
            message = 'Invalid Order Parameters'
        } else if (err instanceof ccxt.NetworkError) {
            message = 'Network / Connectivity Error'
        } else if (err instanceof ccxt.RateLimitExceeded) {
            message = 'Rate Limit Exceeded'
        }

        logError(`${operation} -> ${message}: ${reason}`)

        let docs = {
            project: 'Foundations',
            category: 'Topic',
            type: 'TS LF Trading Bot Error - ' + message,
            placeholder: {}
        }

        let contextInfo = {
            symbol: symbol,
            operation: operation,
            reason: reason
        }

        TS.projects.education.utilities.docsFunctions.buildPlaceholder(docs, err, tradingSystemNode.name, undefined, undefined, undefined, contextInfo)
        tradingSystem.addError([tradingSystemNode.id, message, docs])
    }

    async function cancelOrder(tradingSystemOrder, tradingEngineOrder) {

        let orderId = tradingEngineOrder.exchangeId.value

        /* Basic Logging */
        logInfo("cancelOrder -> Entering function. orderId = " + orderId);

        // const symbol = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.baseAsset.referenceParent.config.codeName + '/' + TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.quotedAsset.referenceParent.config.codeName
        const symbol = TS.projects.foundations.globals.taskConstants.TASK_NODE.parentNode.parentNode.parentNode.referenceParent.config.codeName

        /* Basic Validations */
        if (exchange.has['fetchOrder'] === false) {
            logError("cancelOrder -> Exchange does not support fetchOrder command.");
            return
        }

        try {
            let order = await exchange.cancelOrder(orderId, symbol)
            logInfo("cancelOrder -> Response from the Exchange: " + JSON.stringify(order));
            return true
        } catch (err) {
            if (err instanceof ccxt.OrderNotFound) {
                logInfo("cancelOrder -> Order already closed or not found.")
                return true
            }
            handleError(err, "cancelOrder", tradingSystemOrder)
        }
    }

    function logInfo(message) {
        TS.projects.foundations.globals.loggerVariables.VARIABLES_BY_PROCESS_INDEX_MAP.get(processIndex).BOT_MAIN_LOOP_LOGGER_MODULE_OBJECT.write(MODULE_NAME, '[INFO] ' + message)
    }

    function logError(message) {
        TS.projects.foundations.globals.loggerVariables.VARIABLES_BY_PROCESS_INDEX_MAP.get(processIndex).BOT_MAIN_LOOP_LOGGER_MODULE_OBJECT.write(MODULE_NAME, '[ERROR] ' + message)
    }
};

