import {
	HorizontalTextAlignControlWithPath,
	ToggleGroupWithPath,
	InputControlWithPath,
	KubioPanelBody,
} from '@kubio/controls';
import { withComputedData, WithDataPathTypes } from '@kubio/core';
import { __ } from '@wordpress/i18n';
import { ElementsEnum } from '../../elements';
import { headingTypeOptions, pagesFields, blogFields } from '../../config';
import { useInheritedTextAlign } from '@kubio/global-data';

// the title formats ( pagesFields or blogFields ), in the settings panels and the toolbar Title formats popover
export const PageTitleFormatControls = ( { fields } ) =>
	fields.map( ( item ) => (
		<InputControlWithPath
			key={ item.path }
			label={ item.label }
			path={ 'templates.' + item.path }
			type={ WithDataPathTypes.ATTRIBUTE }
		/>
	) );

const Panel = ( { computed, dataHelper } ) => {
	const { defaultTextAlign } = computed;
	const commonOptions = {
		type: WithDataPathTypes.STYLE,
		style: ElementsEnum.CONTAINER,
	};

	const valueHorizontalAlign =
		undefined === dataHelper.getStyle( 'textAlign' )
			? defaultTextAlign
			: dataHelper.getStyle( 'textAlign' );

	return (
		<>
			<KubioPanelBody title={ __( 'Page Title Properties', 'kubio' ) }>
				<ToggleGroupWithPath
					label={ __( 'Heading type', 'kubio' ) }
					path="level"
					options={ headingTypeOptions }
					type={ WithDataPathTypes.PROP }
				/>
				<HorizontalTextAlignControlWithPath
					label={ __( 'Text align', 'kubio' ) }
					path="textAlign"
					useContentAlignIcons={ false }
					media={ 'auto' }
					defaultValue={ defaultTextAlign }
					value={ valueHorizontalAlign }
					{ ...commonOptions }
				/>
			</KubioPanelBody>
			<KubioPanelBody title={ __( 'Formatting for Pages', 'kubio' ) }>
				<PageTitleFormatControls fields={ pagesFields } />
			</KubioPanelBody>
			<KubioPanelBody title={ __( 'Formatting for Blog', 'kubio' ) }>
				<PageTitleFormatControls fields={ blogFields } />
			</KubioPanelBody>
		</>
	);
};

const useComputed = () => {
	const defaultTextAlign = useInheritedTextAlign();

	return {
		defaultTextAlign,
	};
};

const PanelWithData = withComputedData( useComputed )( Panel );

export default PanelWithData;
