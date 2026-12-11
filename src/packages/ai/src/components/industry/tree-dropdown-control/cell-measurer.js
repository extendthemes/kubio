/**
 * react-virtualized's CellMeasurer ( 9.22 ) without its react-dom fallback, an API removed in React 19:
 * the cell must hand its node over through the `registerChild` render prop.
 */
import { PureComponent } from '@wordpress/element';

const EMPTY_SIZE = { height: 0, width: 0 };

class CellMeasurer extends PureComponent {
	_child = null;

	componentDidMount() {
		this._maybeMeasureCell();
	}

	componentDidUpdate() {
		this._maybeMeasureCell();
	}

	_getIndexes() {
		const { columnIndex = 0, rowIndex = this.props.index || 0 } =
			this.props;
		return { columnIndex, rowIndex };
	}

	_measure = () => {
		const { cache, parent } = this.props;
		const { columnIndex, rowIndex } = this._getIndexes();
		const { height, width } = this._getCellMeasurements();

		if (
			height !== cache.getHeight( rowIndex, columnIndex ) ||
			width !== cache.getWidth( rowIndex, columnIndex )
		) {
			cache.set( rowIndex, columnIndex, width, height );
			parent?.recomputeGridSize?.( { columnIndex, rowIndex } );
		}
	};

	_registerChild = ( element ) => {
		this._child = element;
		if ( element ) {
			this._maybeMeasureCell();
		}
	};

	_getCellMeasurements() {
		const { cache } = this.props;
		const node = this._child;
		const view = node?.ownerDocument?.defaultView;

		if ( ! view || ! ( node instanceof view.HTMLElement ) ) {
			return EMPTY_SIZE;
		}

		// a cell measured before keeps its old size inline: clear it to measure the content
		const styleWidth = node.style.width;
		const styleHeight = node.style.height;

		if ( ! cache.hasFixedWidth() ) {
			node.style.width = 'auto';
		}
		if ( ! cache.hasFixedHeight() ) {
			node.style.height = 'auto';
		}

		const height = Math.ceil( node.offsetHeight );
		const width = Math.ceil( node.offsetWidth );

		if ( styleWidth ) {
			node.style.width = styleWidth;
		}
		if ( styleHeight ) {
			node.style.height = styleHeight;
		}

		return { height, width };
	}

	_maybeMeasureCell() {
		const { cache, parent } = this.props;
		const { columnIndex, rowIndex } = this._getIndexes();

		if ( ! cache.has( rowIndex, columnIndex ) ) {
			const { height, width } = this._getCellMeasurements();
			cache.set( rowIndex, columnIndex, width, height );
			parent?.invalidateCellSizeAfterRender?.( {
				columnIndex,
				rowIndex,
			} );
		}
	}

	render() {
		const { children } = this.props;
		return typeof children === 'function'
			? children( {
					measure: this._measure,
					registerChild: this._registerChild,
			  } )
			: children;
	}
}

export { CellMeasurer };
