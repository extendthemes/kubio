import { withPropsChecker } from '@kubio/core';
import { useState } from '@wordpress/element';
import { AccordionContext } from '../../context';
import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { Accordion } from './component';

function AccordionEdit( props ) {
	const [ currentAccordionSlugs, setCurrentAccordionSlugs ] = useState( [] );

	const { openMultipleItems } = props.attributes.kubio.props;

	const setActiveItem = ( slug ) => {
		if ( slug ) {
			let slugIncluded = false;
			const arr = currentAccordionSlugs.filter( ( el ) => {
				if ( el === slug ) {
					slugIncluded = true;
					return false;
				}
				return true;
			} );
			if ( ! openMultipleItems ) {
				setCurrentAccordionSlugs( slugIncluded ? [] : [ slug ] );
			} else {
				setCurrentAccordionSlugs(
					slugIncluded ? arr : [ ...arr, slug ]
				);
			}
		} else {
			setCurrentAccordionSlugs( [] );
		}
	};

	const setOnlyActiveItem = ( slug ) => {
		if ( slug ) {
			setCurrentAccordionSlugs( [ slug ] );
		}
	};

	const context = {
		setActiveItem,
		currentAccordionSlugs: currentAccordionSlugs || [],
		setOnlyActiveItem,
		accordionClientId: props.clientId,
	};

	return (
		<AccordionContext.Provider value={ context }>
			<Content { ...props } />
			<Style { ...props } />
			<Accordion { ...props } />
		</AccordionContext.Provider>
	);
}

export default withPropsChecker( AccordionEdit );
