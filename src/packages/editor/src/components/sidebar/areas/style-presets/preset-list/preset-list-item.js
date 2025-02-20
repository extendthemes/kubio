import { __ } from '@wordpress/i18n';
import classnames from 'classnames';

const PresetListItem = ( {
	isActive = false,
	className,
	children,
	...props
} ) => {
	return (
		<div
			className={ classnames(
				'kubio-style-preset-list__item',
				{
					'kubio-style-preset-list__item--active': isActive,
				},
				className
			) }
			{ ...props }
		>
			{ children }
		</div>
	);
};

export { PresetListItem };
