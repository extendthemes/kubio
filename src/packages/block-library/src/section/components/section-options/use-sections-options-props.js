import { useState, useCallback, useEffect } from '@wordpress/element';
import _ from 'lodash';

import { useHoveredSection } from '@kubio/core';

const useSectionsOptionsProps = ( options ) => {
	const [ isHovered, setIsHovered ] = useState( false );
	const defaultOptions = {
		enabled: true,
		menuItems: [],
		clientId : false
	};
	const mergedOptions = _.merge( {}, defaultOptions, options );
	const { enabled, menuItems, clientId } = mergedOptions;

	const onMouseOver = useCallback( () => {
		setIsHovered( true );
	}, []);
	
	const onMouseOut = useCallback( () => {
		setIsHovered( false );
	}, [] );

	if ( ! enabled ) {
		return {
			sectionOptionsProps: {},
			containerProps: {},
		};
	}

	const sectionOptionsProps = {
		isHovered,
		menuItems,
	};

	const { clientId: hoveredClientId } = useHoveredSection();

	useEffect(() => {
		setIsHovered(hoveredClientId == clientId)
	}, [hoveredClientId]);

	const containerProps = !window.isKubioBlockEditor ? {
		onMouseEnter: onMouseOver,
		onMouseLeave: onMouseOut
	} : {};

	return {
		sectionOptionsProps,
		containerProps,
	};
};

export { useSectionsOptionsProps };
