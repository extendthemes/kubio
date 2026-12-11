import { deepmergeAll } from '@kubio/utils';
import { compose, createHigherOrderComponent } from '@wordpress/compose';
import { useRef } from '@wordpress/element';
import { useKubioBlockContext } from '../../context';
import isShallowEqual from '@wordpress/is-shallow-equal';
import { each, isFunction } from 'lodash';
import isEqual from 'react-fast-compare';

const optionsDefault = {
	loadColibriData: false,
	useClientData: false,
	autoSave: false,
	clientId: null,
	propName: 'dataHelper',
};

/**
 * @typedef {import('../../data-wrapper/access').ColibriHelper} ColibriHelper
 */

/**
 * @callback MapSelectToPropsCallback
 * @param {ColibriHelper} dataHelper
 * @param {Object}        props
 * @param {string}        blockType
 */

const optionsAutoSaveDefault = {
	...optionsDefault,
	autoSave: true,
	loadColibriData: true,
};

/**
 * @param {MapSelectToPropsCallback | MapSelectToPropsCallback[]} mapSelectToProps
 * @param {any}                                                   options
 */
const withColibriDataAutoSave = ( mapSelectToProps, options = null ) => {
	const mergedOptions = deepmergeAll( [
		{},
		optionsAutoSaveDefault,
		options,
	] );
	return withColibriData( mapSelectToProps, mergedOptions );
};

const getMappedProps = ( dataHelper, ownProps, mapSelectToProps ) => {
	const { name } = ownProps;

	if ( isFunction( mapSelectToProps ) ) {
		mapSelectToProps = [ mapSelectToProps ];
	}

	const maps = [];

	each( mapSelectToProps, ( mapSelectToPropsFct ) => {
		if ( ! isFunction( mapSelectToPropsFct ) ) {
			return;
		}
		maps.push( mapSelectToPropsFct( dataHelper, ownProps, name ) );
	} );

	return maps;
};

/**
 * Returns the computed props ( a deep copy of the mapped props ). The copy is expensive and runs on every render
 * of every block, so the previous copy is reused when the mapped props are equal to it. The comparison is made
 * against the copy, which nothing else changes, not against the previous mapped props.
 *
 * @param {Object|null} previous The previous computed props.
 * @param {Array}       maps     The mapped props.
 * @return {Object} The computed props.
 */
const computeProps = ( previous, maps ) => {
	if ( maps.length === 1 && previous && isEqual( maps[ 0 ], previous ) ) {
		return previous;
	}

	return deepmergeAll( [ {}, ...maps ] );
};

/**
 * @param {MapSelectToPropsCallback | MapSelectToPropsCallback[]} mapSelectToProps
 * @param {any}                                                   options
 */

const withColibriData = ( mapSelectToProps ) => {
	return compose(
		createHigherOrderComponent(
			( WrappedComponent ) => ( ownProps ) => {
				const { name, ...rest } = ownProps;
				const { dataHelper } = useKubioBlockContext();

				const computedProps = useRef( null );
				const nextComputedProps = computeProps(
					computedProps.current,
					getMappedProps( dataHelper, ownProps, mapSelectToProps )
				);

				if (
					! isShallowEqual( nextComputedProps, computedProps.current )
				) {
					computedProps.current = nextComputedProps;
				}

				return (
					<WrappedComponent
						{ ...rest }
						dataHelper={ dataHelper }
						computed={ computedProps.current }
						name={ name }
					/>
				);
			},
			'withColibriData/computed'
		)
	);
};
export { withColibriData, withColibriDataAutoSave };
