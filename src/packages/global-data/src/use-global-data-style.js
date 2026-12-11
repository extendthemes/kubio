import { Merger, useActiveMedia, withColibri } from '@kubio/core';
import { ParserUtils, getFilteredTypes } from '@kubio/style-manager';
import { deepmergeAll } from '@kubio/utils';
import { useCallback, useMemo } from '@wordpress/element';
import { kashe } from 'kashe';
import _ from 'lodash';
import useGlobalDataEntity from './use-global-data-entity';

const customMerger = kashe( ( sharedData, types ) => {
	const { model, statesByComponent } = ParserUtils.normalizeBlockData(
		{
			attributes: {
				kubio: sharedData,
			},
		},
		{
			supports: {
				kubio: types.definitions.globalStyle,
			},
		}
	);

	for ( const prop in statesByComponent ) {
		statesByComponent[ prop ] = Object.values( types.enums.states );
	}

	const style = Merger.mergeStyle( {}, model.style, { statesByComponent } );
	const props = Merger.mergeProps( {}, model.props );

	return {
		...sharedData,
		style: style?.shared,
		_style: style?.local,
		props: props?.shared,
		_props: props?.local,
	};
} );

const useGlobalDataStyle = () => {
	const {
		getPathValue,
		setPathValue,
		defaultGlobalStyle,
		defaultInitialGlobalStyle,
		globalData,
	} = useGlobalDataEntity();

	const globalStyleData = useMemo( () => {
		return getPathValue( 'globalStyle' );

		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ globalData, getPathValue ] );

	const media = useActiveMedia();

	const dataHelperDefaultOptionsContext = useMemo(
		() => ( {
			defaultOptions: {
				media,
			},
		} ),
		[ media ]
	);

	const globalStyleHelper = useMemo(
		() =>
			withColibri.init(
				{
					kubio: globalStyleData,
				},
				{},
				'',
				{
					autoSave: true,
					dataHelperDefaultOptionsContext,
					customMerger: ( sharedData ) =>
						customMerger( sharedData, getFilteredTypes() ),
					_updateStoreFunction: ( clientId, hooks, data ) => {
						const style = _.get( data, 'kubio', {} );
						setPathValue( 'globalStyle', style );
					},
				}
			),
		[ globalStyleData, dataHelperDefaultOptionsContext, setPathValue ]
	);

	const getPropDefaultGlobalValue = useCallback(
		( path, options = {} ) => {
			const defaultValuePath =
				globalStyleHelper.getPropsRoot( options ) + '.' + path;
			return _.get( defaultGlobalStyle, defaultValuePath );
		},
		[ defaultGlobalStyle, globalStyleHelper ]
	);
	const getStyleDefaultGlobalValue = useCallback(
		( path, options = {} ) => {
			const defaultValuePath =
				globalStyleHelper.getStyleRoot( options ) + '.' + path;
			return _.get( defaultGlobalStyle, defaultValuePath );
		},
		[ defaultGlobalStyle, globalStyleHelper ]
	);
	const getPropInitialDefaultGlobalValue = useCallback(
		( path, options = {} ) => {
			const defaultValuePath =
				globalStyleHelper.getPropsRoot( options ) + '.' + path;
			return _.get( defaultInitialGlobalStyle, defaultValuePath );
		},
		[ defaultInitialGlobalStyle, globalStyleHelper ]
	);
	const getStyleInitialDefaultGlobalValue = useCallback(
		( path, options = {} ) => {
			const defaultValuePath =
				globalStyleHelper.getStyleRoot( options ) + '.' + path;
			return _.get( defaultInitialGlobalStyle, defaultValuePath );
		},
		[ defaultInitialGlobalStyle, globalStyleHelper ]
	);
	const resetToInitialData = useCallback(
		( path, options = {} ) =>
			() => {
				const baseOptions = {
					media,
					mergeData: false,
				};

				const combinedPaths = _.castArray( path );
				const mergedOptions = deepmergeAll( [
					{},
					baseOptions,
					options,
				] );

				_.forEach( combinedPaths, function ( combinedPath ) {
					const stylePath =
						globalStyleHelper.getStyleRoot( mergedOptions ) +
						'.' +
						combinedPath;

					const globalInitialValue = _.get(
						defaultInitialGlobalStyle,
						stylePath
					);

					if ( undefined !== globalInitialValue ) {
						globalStyleHelper.setStyle(
							combinedPath,
							globalInitialValue,
							mergedOptions
						);
					} else {
						globalStyleHelper.unsetStyle(
							combinedPath,
							'',
							mergedOptions
						);
					}
				} );
			},
		[ defaultInitialGlobalStyle, globalStyleHelper, media ]
	);
	return {
		getPropDefaultGlobalValue,
		getPropInitialDefaultGlobalValue,
		getStyleDefaultGlobalValue,
		getStyleInitialDefaultGlobalValue,
		globalStyle: globalStyleHelper,
		globalStyleData,
		resetToInitialData,
	};
};

export default useGlobalDataStyle;
