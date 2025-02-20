import { STORE_KEY as KUBIO_STORE_KEY } from '@kubio/constants';
import { TemplatePartOverlay } from '@kubio/controls';
import {
	TemplatePartContext,
	withColibriData,
	withStyledElements,
} from '@kubio/core';

import { compose } from '@wordpress/compose';
import { AsyncModeProvider, useSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';
import _ from 'lodash';
import TemplatePartEdit from '../common/template-part/edit';

const Component = ( props ) => {
	const { StyledElements, clientId } = props;

	const templateContextValue = useMemo( () => {
		return {
			name: 'header',
		};
	}, [] );

	const content = (
		<AsyncModeProvider value={ false }>
			<TemplatePartEdit
				blockArea="header"
				tagName={ StyledElements.Container }
				{ ...props }
			/>
		</AsyncModeProvider>
	);

	return (
		<TemplatePartContext.Provider value={ templateContextValue }>
			<TemplatePartOverlay
				templatePart="header"
				clientId={ clientId }
				from="header"
			>
				{ content }
			</TemplatePartOverlay>
		</TemplatePartContext.Provider>
	);
};

const Header = compose( withColibriData(), withStyledElements() )( Component );

export { Header };
