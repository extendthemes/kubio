/**
 * WordPress dependencies
 */
import {
	getBlockSelectedWithParent,
	SELECTED_WITH_PARENT_ALWAYS,
	useBlocksSelectedWithParentChange,
} from '@kubio/core-hooks';
import { Button, Tooltip } from '@wordpress/components';
import { useSelect, useDispatch } from '@wordpress/data';
import { __, _x } from '@wordpress/i18n';
import { chevronRightSmall, Icon, lock } from '@wordpress/icons';
import { useRef } from '@wordpress/element';

/**
 * Internal dependencies
 */
import BlockTitle from '../block-title';
import { store as blockEditorStore } from '../../store';
import { unlock } from '../../lock-unlock';
import { useBlockElementRef } from '../block-list/use-block-props/use-block-refs';
import getEditorRegion from '../../utils/get-editor-region';
import useBlockLock from '../block-lock/use-block-lock';

// kubio: the tooltip of a block selected with its parent, by reason
const SELECTED_WITH_PARENT_TOOLTIPS = {
	[ SELECTED_WITH_PARENT_ALWAYS ]: __(
		'This block is managed by one of its parents.',
		'kubio'
	),
};

// kubio: a locked block ( the selected one and its parents ): a lock icon before its name, its tooltip tells what the
// lock stops
const BreadcrumbLockIndicator = ( { clientId } ) => {
	const { isLocked, canMove, canRemove } = useBlockLock( clientId );
	if ( ! isLocked ) {
		return null;
	}

	let text = __( 'This block is locked: it can’t be edited.', 'kubio' );
	if ( ! canMove && ! canRemove ) {
		text = __(
			'This block is locked: it can’t be moved or removed.',
			'kubio'
		);
	} else if ( ! canMove ) {
		text = __( 'This block is locked: it can’t be moved.', 'kubio' );
	} else if ( ! canRemove ) {
		text = __( 'This block is locked: it can’t be removed.', 'kubio' );
	}

	return (
		<Tooltip text={ text }>
			<span
				className="kubio-breadcrumb-lock"
				role="img"
				aria-label={ text }
			>
				<Icon icon={ lock } size={ 14 } />
			</span>
		</Tooltip>
	);
};

/**
 * Block breadcrumb component, displaying the hierarchy of the current block selection as a breadcrumb.
 *
 * @param {Object} props               Component props.
 * @param {string} props.rootLabelText Translated label for the root element of the breadcrumb trail.
 * @return {Element}                   Block Breadcrumb.
 */
function BlockBreadcrumb( { rootLabelText } ) {
	const { selectBlock, clearSelectedBlock } = useDispatch( blockEditorStore );
	const { clientId, parents, hasSelection } = useSelect( ( select ) => {
		const {
			getSelectionStart,
			getSelectedBlockClientId,
			getEnabledBlockParents,
		} = unlock( select( blockEditorStore ) );
		const selectedBlockClientId = getSelectedBlockClientId();
		return {
			parents: getEnabledBlockParents( selectedBlockClientId ),
			clientId: selectedBlockClientId,
			hasSelection: !! getSelectionStart().clientId,
		};
	}, [] );

	// kubio: the blocks selected with their parent ( the parts of a block ) are
	// greyed out, a tooltip tells why
	useBlocksSelectedWithParentChange();

	// translators: Default label for the Document in the Block Breadcrumb.
	const rootLabel =
		rootLabelText || _x( 'Document', 'noun, breadcrumb', 'kubio' );

	// We don't care about this specific ref, but this is a way
	// to get a ref within the editor canvas so we can focus it later.
	const blockRef = useRef();
	useBlockElementRef( clientId, blockRef );

	/*
	 * Disable reason: The `list` ARIA role is redundant but
	 * Safari+VoiceOver won't announce the list otherwise.
	 */
	/* eslint-disable jsx-a11y/no-redundant-roles */
	return (
		<ul
			className="block-editor-block-breadcrumb"
			role="list"
			aria-label={ __( 'Block breadcrumb', 'kubio' ) }
		>
			<li
				className={
					! hasSelection
						? 'block-editor-block-breadcrumb__current'
						: undefined
				}
				aria-current={ ! hasSelection ? 'true' : undefined }
			>
				{ hasSelection && (
					<Button
						size="small"
						className="block-editor-block-breadcrumb__button"
						onClick={ () => {
							// Find the block editor wrapper for the selected block
							const blockEditor = blockRef.current?.closest(
								'.editor-styles-wrapper'
							);

							clearSelectedBlock();

							getEditorRegion( blockEditor )?.focus();
						} }
					>
						{ rootLabel }
					</Button>
				) }
				{ ! hasSelection && <span>{ rootLabel }</span> }
				{ !! clientId && (
					<Icon
						icon={ chevronRightSmall }
						className="block-editor-block-breadcrumb__separator"
					/>
				) }
			</li>

			{ parents.map( ( parentClientId ) => {
				const selectedWithParent =
					getBlockSelectedWithParent( parentClientId );
				const button = (
					<Button
						size="small"
						className="block-editor-block-breadcrumb__button"
						onClick={ () => selectBlock( parentClientId ) }
						disabled={ !! selectedWithParent }
						accessibleWhenDisabled
					>
						<BreadcrumbLockIndicator clientId={ parentClientId } />
						<BlockTitle
							clientId={ parentClientId }
							maximumLength={ 35 }
							context="breadcrumb"
						/>
					</Button>
				);
				return (
					<li key={ parentClientId }>
						{ selectedWithParent ? (
							<Tooltip
								className="kubio-breadcrumb-selected-with-parent__tooltip"
								text={
									SELECTED_WITH_PARENT_TOOLTIPS[
										selectedWithParent
									]
								}
							>
								{ button }
							</Tooltip>
						) : (
							button
						) }
						<Icon
							icon={ chevronRightSmall }
							className="block-editor-block-breadcrumb__separator"
						/>
					</li>
				);
			} ) }
			{ !! clientId && (
				<li
					className="block-editor-block-breadcrumb__current"
					aria-current="true"
				>
					<BreadcrumbLockIndicator clientId={ clientId } />
					<BlockTitle
						clientId={ clientId }
						maximumLength={ 35 }
						context="breadcrumb"
					/>
				</li>
			) }
		</ul>
		/* eslint-enable jsx-a11y/no-redundant-roles */
	);
}

export default BlockBreadcrumb;
