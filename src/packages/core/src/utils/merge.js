import { Media, Utils } from '@kubio/style-manager';
import { mergeNoArrays, deepmergeAll } from '@kubio/utils';
import _ from 'lodash';
import { getBlockCurrentData, getBlockDefault } from './index';

const { mediasById } = Media;
const { denormalizeComponents, normalizeStyle, keepWholeShadows } = Utils;

const mergeProps = ( defaultProps, nodeProps ) => {
	const result = defaultProps;

	_.each( nodeProps, ( propsOfType, propsType ) => {
		const props = mergeNoArrays(
			{},
			defaultProps[ propsType ],
			propsOfType
		);
		const medias = _.get( props, 'media', {} );

		_.unset( props, 'media' );

		const merged = {
			...props,
		};

		const defaultMedia = props;

		Object.keys( mediasById ).forEach( ( mediaName ) => {
			if ( mediaName !== 'desktop' ) {
				_.set(
					merged,
					[ 'media', mediaName ],
					mergeNoArrays( {}, defaultMedia, medias[ mediaName ] )
				);
			}
		} );

		result[ propsType ] = merged;
	} );
	return result;
};

//const defaultStyle = getDefaultStyle( node );
// 	const nodeStyle = getNodeStyle( node );
const mergeStyle = ( style, defaultStyle, { states, statesByComponent } ) => {
	const result = defaultStyle;
	_.each( defaultStyle, ( defaultStyleObj, name ) => {
		const mergedStyle = mergeNoArrays(
			{},
			defaultStyleObj,
			_.get( style, name, {} )
		);

		if ( _.isEmpty( mergedStyle ) ) {
			return mergedStyle;
		}

		const styledComponents = normalizeStyle( mergedStyle, {
			skipClone: true,
		} );

		const mergeStyledComponents = mergeNormalizedComponents(
			styledComponents,
			{
				states,
				statesByComponent,
			}
		);

		const denormalizedMergedStyle = denormalizeComponents(
			mergeStyledComponents
		);
		result[ name ] = denormalizedMergedStyle;
	} );

	return result;
};

const mergeNormalizedComponents = ( style, { states, statesByComponent } ) => {
	const merged = {};
	Object.keys( style ).forEach( ( componentName ) => {
		let componentStates = _.get( statesByComponent, componentName, states );
		if ( componentName === 'default' ) {
			componentStates = states;
		}
		merged[ componentName ] = mergeNormalizedStyle(
			style[ componentName ],
			{
				states: componentStates,
			}
		);
	} );
	return merged;
};

const mergeNormalizedStyle = function ( style, { states } ) {
	const merged = {};
	addState( style, 'normal', merged );
	_.each( states, ( stateId ) => {
		if ( stateId !== 'normal' ) {
			addState( style, stateId, merged );
		}
	} );
	return merged;
};

/**
 * A background's layers are the desktop's on every device: a device keeps its own main background
 * (image[0], merged over the desktop's field by field) and takes the desktop's layers (image[1..]) — a list a device
 * held, written whole when a layer's field changed there, was merged index by index and kept a layer the desktop had
 * deleted. Twin of StyleRender.php's withDesktopLayers.
 *
 * @param {Object} deviceStyle  a device's merged style of a state (changed in place)
 * @param {Object} desktopStyle the desktop's merged style of that state
 * @return {Object} deviceStyle
 */
const withDesktopLayers = ( deviceStyle, desktopStyle ) => {
	const desktopList = desktopStyle?.background?.image;
	const deviceList = deviceStyle?.background?.image;
	if ( ! Array.isArray( deviceList ) || ! Array.isArray( desktopList ) ) {
		return deviceStyle;
	}
	deviceStyle.background.image = [
		deviceList[ 0 ] ?? desktopList[ 0 ],
		...desktopList.slice( 1 ).map( ( layer ) => _.cloneDeep( layer ) ),
	].filter( ( item ) => item !== undefined );
	return deviceStyle;
};

const addState = ( normalizedStyle, state, merged = {} ) => {
	const isNormal = state === 'normal';
	const desktopNormalStyle = isNormal
		? {}
		: _.get( normalizedStyle, 'desktop.normal' );

	const desktopStateStyle = _.get( normalizedStyle, 'desktop.' + state );
	_.set(
		merged,
		'desktop.' + state,
		keepWholeShadows(
			deepmergeAll( [ {}, desktopNormalStyle, desktopStateStyle ] ),
			[ desktopNormalStyle, desktopStateStyle ]
		)
	);

	Object.keys( normalizedStyle ).forEach( ( mediaName ) => {
		if ( mediaName === 'desktop' ) {
			return;
		}

		const deviceNormalMergedStyle = isNormal
			? {}
			: _.get( merged, mediaName + '.normal' );

		const statePath = mediaName + '.' + state;
		const deviceStateStyle = _.get( normalizedStyle, statePath, {} );

		_.set(
			merged,
			statePath,
			withDesktopLayers(
				keepWholeShadows(
					deepmergeAll( [
						{},
						desktopNormalStyle,
						deviceNormalMergedStyle,
						desktopStateStyle,
						deviceStateStyle,
					] ),
					[
						desktopNormalStyle,
						deviceNormalMergedStyle,
						desktopStateStyle,
						deviceStateStyle,
					]
				),
				_.get( merged, 'desktop.' + state )
			)
		);
	} );
};

const mergeBlockData = ( block ) => {
	const { name } = block;
	const blockData = getBlockCurrentData( block );
	const blockDefault = getBlockDefault( name );
	const { model = {} } = blockData;
	const props = mergeProps(
		window.structuredClone( blockDefault.props ),
		model.props
	);
	const style = mergeStyle(
		model.style,
		window.structuredClone( blockDefault.style ),
		{
			statesByComponent: blockData.statesByComponent,
		}
	);
	return {
		style,
		props,
	};
};
const mergeMainAttribute = ( sharedData, blockName ) => {
	const merged = mergeBlockData( {
		name: blockName,
		attributes: { kubio: sharedData },
	} );
	const { style, props } = merged;
	return {
		...sharedData,
		style: style?.shared,
		_style: style?.local,
		props: props?.shared,
		_props: props?.local,
	};
};

export {
	mergeNormalizedComponents,
	mergeNormalizedStyle,
	mergeStyle,
	mergeProps,
	mergeBlockData,
	mergeMainAttribute,
};
