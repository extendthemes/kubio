import {
	ToolbarAlignControlWithPath,
	toolbarFactory,
	ToolbarRegion,
	ToolbarStylePopover,
} from '@kubio/controls';
import { ToolbarButton } from '@wordpress/components';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { plusCircle } from '@wordpress/icons';
import { ElementsEnum } from '../elements';
import { SocialIconsStyleControls } from '../inspector/style/icon-style';

const AddSocialIcon = ( { dataHelper } ) => {
	const add = useCallback( () => {
		const children = dataHelper.withChildren();
		const lastChild = children[ children.length - 1 ];

		if ( ! lastChild ) {
			return;
		}

		dataHelper.duplicate( {
			clientId: lastChild.clientId,
			unlink: true,
			selectDuplicate: false,
		} );
	}, [ dataHelper ] );

	return (
		<ToolbarButton
			label={ __( 'Add icon', 'kubio' ) }
			icon={ plusCircle }
			onClick={ add }
		/>
	);
};

const Toolbar = toolbarFactory( ( { dataHelper } ) => {
	const { DIRECTIONS, TYPES } = ToolbarAlignControlWithPath;

	return (
		<>
			<ToolbarRegion name="alignLayout">
				<ToolbarAlignControlWithPath
					path="textAlign"
					type="style"
					style={ ElementsEnum.OUTER }
					alignType={ TYPES.CONTAINER }
					alignDirection={ DIRECTIONS.HORIZONTAL }
				/>
			</ToolbarRegion>
			<ToolbarRegion name="items">
				<AddSocialIcon dataHelper={ dataHelper } />
			</ToolbarRegion>
			<ToolbarRegion name="styling">
				<ToolbarStylePopover>
					<SocialIconsStyleControls />
				</ToolbarStylePopover>
			</ToolbarRegion>
		</>
	);
} );

export { Toolbar };
