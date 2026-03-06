exports.newFoundationsFunctionLibrariesSafetyGuard = function () {
    const MODULE_NAME = "Safety Guard"
    let thisObject = {
        validateOrder: validateOrder
    }
    return thisObject

    function validateOrder(tradingSystemOrder, tradingEngineOrder, exchange) {
        /* High-End liquidation protection and Fat-Finger prevention */
        const MAX_ORDER_SIZE_USD = 50000
        const MIN_LIQUIDATION_DISTANCE = 0.05 // 5%

        let orderSizeUSD = tradingEngineOrder.orderQuotedAsset.size.value
        if (orderSizeUSD > MAX_ORDER_SIZE_USD) {
            throw new Error(`Order size ${orderSizeUSD} USD exceeds Safety Guard limit of ${MAX_ORDER_SIZE_USD}`)
        }

        // Logic for liquidation distance check could be added here if leverage is known
        return true
    }
}
