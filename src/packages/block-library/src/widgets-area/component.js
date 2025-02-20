import { ElementsEnum } from './elements';
import { compose } from '@wordpress/compose';
import {
	ServerSideRender,
	withColibriData,
	withColibriDataAutoSave,
	withContainerBase,
	withEdit,
	withStyledElements,
} from '@kubio/core';
import { useKubioInnerBlockProps } from '../common/hooks/use-kubio-inner-block-props';
import { NoWidgetAreaSelected } from './components/placeholders';
import { useCallback } from '@wordpress/element';

const Component = ( props ) => {
	const { computed, StyledElements } = props;

	const { id, setWidgetAreaId } = computed;

	const innerBlocksProps = useKubioInnerBlockProps( {}, {} );

	const attributes = {
		id,
	};

	return (
		<StyledElements.Container { ...innerBlocksProps }>
			{ id && (
				<ServerSideRender
					block={ 'kubio/widget-area' }
					attributes={ attributes }
				/>
			) }
			{ ! id && (
				<NoWidgetAreaSelected setWidgetAreaId={ setWidgetAreaId } />
			) }
		</StyledElements.Container>
	);
};
const stylesMapper = ( { computed } = {} ) => {
	return {};
};

const useComputed = ( dataHelper, ownProps ) => {
	const id = dataHelper.getAttribute( 'id', '' );

	const setWidgetAreaId = useCallback(
		( value ) => {
			dataHelper.setAttribute( 'id', value );
		},
		[ dataHelper ]
	);
	return { id, setWidgetAreaId };
};

const WidgetsAreaCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( stylesMapper ),
	withContainerBase()
);

const WidgetsArea = WidgetsAreaCompose( Component );

export { WidgetsArea };
