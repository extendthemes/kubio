import { DropdownWithHover } from '@kubio/controls';
import _ from 'lodash';
import { Icon, MenuGroup, MenuItem } from '@wordpress/components';
import {
	forwardRef,
	useCallback,
	useImperativeHandle,
	useRef,
	useState,
} from '@wordpress/element';
import classnames from 'classnames';
import { ProItem } from '@kubio/pro';

const DropdownWithHoverWithDescription = forwardRef(
	(
		{ menuItems, toggleButton, onClose, onOpen, popoverProps, className },
		ref
	) => {
		const [ popupIsVisible, setPopupIsVisible ] = useState( false );

		const onToggle = useCallback(
			( newValue ) => {
				setPopupIsVisible( newValue );
				if ( newValue ) {
					onOpen?.();
				} else {
					onClose?.();
				}
			},
			[ setPopupIsVisible, onOpen, onClose ]
		);
		const dropdownRef = useRef();

		useImperativeHandle( ref, () => ( {
			getPopupIsVisible: () => {
				return popupIsVisible;
			},
		} ) );

		return (
			<DropdownWithHover
				className={ classnames(
					'kubio-dropdown-with-hover__section-options',
					className
				) }
				ref={ dropdownRef }
				onToggle={ onToggle }
				toggleElement={ toggleButton }
				popoverProps={ {
					className:
						'kubio-ai-design-section-button__dropdown__popup',
					...popoverProps,
				} }
			>
				<DropdownWithHoverWithDescriptionContent
					dropdownRef={ dropdownRef }
					menuItems={ menuItems }
				/>
			</DropdownWithHover>
		);
	}
);
const DropdownWithHoverWithDescriptionContent = ( {
	dropdownRef,
	menuItems,
} ) => {
	const onClosePopup = _.get( dropdownRef, [ 'current', 'onClose' ], _.noop );

	return (
		<MenuGroup>
			{ menuItems.map(
				(
					{
						label,
						description,
						icon,
						onClick,
						className,
						isPro,
						urlArgs,
						...rest
					},
					index
				) => {
					const onClickWithClose = async () => {
						await onClick();
						onClosePopup();
					};
					const Component = isPro ? ProItem : MenuItem;
					return (
						<Component
							{ ...urlArgs }
							tag={ MenuItem }
							key={ index }
							onClick={ onClickWithClose }
							{ ...rest }
						>
							<div
								className={ classnames(
									'kubio-ai-design-section-button__dropdown',
									className
								) }
							>
								<div className="kubio-ai-design-section-button__dropdown__icon">
									<Icon icon={ icon } />
								</div>
								<div className="kubio-ai-design-section-button__dropdown__content">
									<div className="kubio-ai-design-section-button__dropdown__content__label">
										{ label }
									</div>
									<div className="kubio-ai-design-section-button__dropdown__content__description">
										{ description }
									</div>
								</div>
							</div>
						</Component>
					);
				}
			) }
		</MenuGroup>
	);
};

export { DropdownWithHoverWithDescription };
