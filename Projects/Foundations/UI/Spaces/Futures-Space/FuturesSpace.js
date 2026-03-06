function newFoundationsFuturesSpace() {
    const MODULE_NAME = 'Futures Space'
    let thisObject = {
        container: undefined,
        physics: physics,
        draw: draw,
        getContainer: getContainer,
        initialize: initialize,
        finalize: finalize
    }

    thisObject.container = newContainer()
    thisObject.container.initialize(MODULE_NAME)
    thisObject.container.isDraggeable = false
    thisObject.container.isClickeable = false

    return thisObject

    function finalize() {
        thisObject.container.finalize()
        thisObject.container = undefined
    }

    function initialize() {
        /*
        This space will eventually hold all futures specific UI elements.
        For now it acts as a placeholder and registration point.
        */
        UI.projects.foundations.spaces.sideSpace.createSidePanelTab(thisObject.container, 'Algorithmic-Trading', 'trading-engine', 'Futures', 'right')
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
        /* This space is invisible but it could draw overlays if needed */
    }
}
