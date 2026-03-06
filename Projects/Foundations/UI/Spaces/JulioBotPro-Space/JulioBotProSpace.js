function newFoundationsJulioBotProSpace() {
    const MODULE_NAME = 'JulioBotPro Space'
    let thisObject = {
        container: undefined,
        physics: physics,
        draw: draw,
        getContainer: getContainer,
        initialize: initialize,
        finalize: finalize,
        applyGoldenTemplate: applyGoldenTemplate
    }

    thisObject.container = newContainer()
    thisObject.container.initialize(MODULE_NAME)
    thisObject.container.isDraggeable = false
    thisObject.container.isClickeable = false

    const GOLDEN_TEMPLATES = {
        'BINANCE_FUTURES_AGGRESSIVE': {
            leverage: 20,
            marginType: 'ISOLATED',
            stopLoss: 0.5,
            takeProfit: 1.5,
            positionMode: 'HEDGE'
        },
        'BYBIT_LINEAR_PRO': {
            leverage: 10,
            marginType: 'CROSS',
            stopLoss: 1.0,
            takeProfit: 3.0,
            positionMode: 'HEDGE'
        },
        'OKX_SWAP_SAFE': {
            leverage: 5,
            marginType: 'CROSS',
            stopLoss: 2.0,
            takeProfit: 5.0,
            positionMode: 'ONE_WAY'
        }
    }

    return thisObject

    function finalize() {
        thisObject.container.finalize()
        thisObject.container = undefined
    }

    function initialize() {
        UI.projects.foundations.spaces.sideSpace.createSidePanelTab(thisObject.container, 'Algorithmic-Trading', 'trading-engine', 'JulioBotPro', 'right')
    }

    function applyGoldenTemplate(templateName, node) {
        const template = GOLDEN_TEMPLATES[templateName]
        if (!template) return

        // Logic to inject parameters into the UI Node configuration
        let config = JSON.parse(node.config)
        Object.assign(config, template)
        node.config = JSON.stringify(config, null, 4)

        UI.projects.foundations.spaces.floatingSpace.messenger.showMessage(node.payload, 'Golden Template Applied: ' + templateName, 'Success')
    }

    function fastBacktest(sessionNode) {
        /* Instant Headless Backtest Logic */
        UI.projects.workspaces.spaces.designSpace.workspace.executeAction(sessionNode.payload, 'Run Trading Session')
        UI.projects.foundations.spaces.floatingSpace.messenger.showMessage(sessionNode.payload, 'JulioBotPro: Fast Backtest Started!', 'Info')
    }

    function getContainer(point) {
        if (thisObject.container.frame.isPointInside(point) === true) {
            return thisObject.container
        }
    }

    function physics() {
        thisObject.container.frame.width = 0
        thisObject.container.frame.height = 0
        thisObject.container.frame.position.x = 0
        thisObject.container.frame.position.y = 0
    }

    function draw() {
        // Space for specialized pro dashboards
    }
}
