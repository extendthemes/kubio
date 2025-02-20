import { withColibriDataAutoSave, withStyledElements } from '@kubio/core';
import { useSiteLogoImages } from '@kubio/global-data';
import { compose } from '@wordpress/compose';
import classnames from 'classnames';
import { layoutTypeMap } from './config';
import { ElementsEnum } from './elements';

const Component = ( props ) => {
	const { computed, StyledElements } = props;
	const { layoutTypeProps } = computed;
	const { showImage, showText } = layoutTypeProps;

	const { logoImage, alternateLogoImage, title } = useSiteLogoImages();
	return (
		<StyledElements.Container>
			{ showImage && (
				<>
					<StyledElements.Image src={ logoImage } />
					<StyledElements.AlternateImage src={ alternateLogoImage } />
				</>
			) }

			{ showText && <StyledElements.Text>{ title }</StyledElements.Text> }
		</StyledElements.Container>
	);
};

const stylesMapper = ( { computed } = {} ) => {
	return {
		[ ElementsEnum.CONTAINER ]: {
			className: classnames(
				computed.layoutTypeProps.direction,
				computed.mode
			),
		},
		[ ElementsEnum.IMAGE ]: {},
		[ ElementsEnum.TEXT ]: {},
		[ ElementsEnum.ALTERNATE_IMAGE ]: {},
	};
};

const useComputed = ( dataHelper ) => {
	let layoutType = dataHelper.getProp( 'layoutType' );
	if ( ! layoutType ) {
		layoutType = 'image';
	}

	return {
		layoutType,
		imageUrl: dataHelper.getAttribute( 'imageUrl' ),
		mode: dataHelper.getAttribute( 'mode' ),
		layoutTypeProps: layoutTypeMap[ layoutType ],
		showNormalImage: layoutTypeMap[ layoutType ].showImage,
		showAlternateImage: layoutTypeMap[ layoutType ].showAlternateImage,
	};
};

const LogoCompose = compose(
	withColibriDataAutoSave( useComputed ),
	withStyledElements( stylesMapper )
);

const Logo = LogoCompose( Component );

export { Logo };
