import { __ } from '@wordpress/i18n';
import {
	BaseControl,
	Button,
	Flex,
	FlexBlock,
	FlexItem,
	SelectControl,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalInputControl as InputControl,
} from '@wordpress/components';
import { BlockPlaceholder, GutentagSelectControl } from '@kubio/controls';
import { BlockIcons } from '@kubio/icons';
import classnames from 'classnames';
import { useSidebarsList } from '../hooks/use-sidebars-list';

const NoWidgetAreaSelected = ( { setWidgetAreaId } ) => {
	const sidebarsOptions = useSidebarsList( true );
	const title = __( 'Widget area', 'kubio' );
	let description = __(
		'Use one of the existing widgets area available',
		'kubio'
	);
	if ( sidebarsOptions?.length < 2 ) {
		description = __(
			'Current theme has no Widget Area defined.',
			'kubio'
		);
	}

	return (
		<BlockPlaceholder
			title={ title }
			description={ description }
			icon={ BlockIcons.Contact }
		>
			{ sidebarsOptions.length > 1 && (
				<div className="wp-block-navigation-placeholder__actions">
					<BaseControl>
						<Flex>
							<FlexBlock>
								<BaseControl>
									<SelectControl
										className={ classnames(
											'wp-block-navigation-placeholder__select-control'
										) }
										onChange={ setWidgetAreaId }
										options={ sidebarsOptions }
									/>
								</BaseControl>
							</FlexBlock>
						</Flex>
					</BaseControl>
				</div>
			) }
		</BlockPlaceholder>
	);
};

export { NoWidgetAreaSelected };
