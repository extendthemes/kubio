import { __ } from '@wordpress/i18n';

import LinkConfig from './index';
import { BaseControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { WithDataPathTypes } from '@kubio/core';
import { ProMoreOptions, withCurrentOption } from '@kubio/pro';
import {
	SelectControlWithPath,
	ToggleControlWithPath,
	URLInputWithPath,
} from '../../style-controls';
import PopoverOptionsButton from '../popover-options-button';
import classNames from 'classnames';

const LinkControl = ( {
	computed,
	label = __( 'Link', 'kubio' ),
	withMediaType = true,
	withPlainOptions = false,
} ) => {
	const [ isVisible, toggleVisibility ] = useState( false );
	const { linkIs } = computed;

	const options = (
		<>
			<SelectControlWithPath
				label={ __( 'Open link in', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path="link.typeOpenLink"
				options={ withCurrentOption(
					LinkConfig.linkOpen.options,
					computed?.link?.typeOpenLink,
					__( 'Lightbox', 'kubio' )
				) }
				footer={
					<ProMoreOptions
						label={ __( 'More link options in PRO', 'kubio' ) }
						urlArgs={ { source: 'link', content: 'open-in' } }
					/>
				}
			/>
			{ withMediaType && linkIs?.lightbox && (
				<SelectControlWithPath
					label={ __( 'Media type', 'kubio' ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="link.lightboxMedia"
					options={ LinkConfig.lightboxMedia.options }
				/>
			) }
			<ToggleControlWithPath
				label={ __( 'Add nofollow', 'kubio' ) }
				type={ WithDataPathTypes.ATTRIBUTE }
				path="link.noFollow"
			/>
		</>
	);

	return (
		<>
			<BaseControl
				className={ classNames(
					'kubio-link-control-container',
					'kubio-control'
				) }
			>
				{ /* not focused when the panel opens: the URL input focuses itself by default ( url-input-wordpress.js ), so
				the sidebar scrolled down to the Link field each time a block with a link was selected ( Adi's b23494445 ) */ }
				<URLInputWithPath
					label={ label }
					// eslint-disable-next-line jsx-a11y/no-autofocus -- turns the input's default autofocus off
					autoFocus={ false }
					onClick={ () => toggleVisibility( ! isVisible ) }
					type={ WithDataPathTypes.ATTRIBUTE }
					path="link.value"
				/>

				{ ! withPlainOptions && (
					<PopoverOptionsButton
						popupContent={ options }
						minWidth={ 260 }
					/>
				) }
			</BaseControl>
			{ withPlainOptions && options }
		</>
	);
};

export { LinkControl };
