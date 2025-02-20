import { cloneDeep, get, set, unset } from 'lodash';

const kubioMigrations = [
	{
		id: 1,
		handleAttributes: ( oldAttributes ) => {
			const nextAttribute = cloneDeep( oldAttributes );
			const descendantsPath = 'kubio.style.descendants';

			unset( nextAttribute, `${ descendantsPath }.commentInfo` );
			unset( nextAttribute, `${ descendantsPath }.commentInfoContainer` );

			const commentMetaTypo = get(
				oldAttributes,
				`${ descendantsPath }.commentInfoContainer.typography`
			);

			set(
				nextAttribute,
				`${ descendantsPath }.commentDate.typography`,
				commentMetaTypo
			);

			set(
				nextAttribute,
				`${ descendantsPath }.commentEdit.typography`,
				commentMetaTypo
			);

			set(
				nextAttribute,
				`${ descendantsPath }.descendants.commentAuthorLink`,
				get( oldAttributes, `${ descendantsPath }.commentAuthorName` )
			);

			// remove comments marigin
			unset( nextAttribute, `${ descendantsPath }.comment.margin.left` );
			unset(
				nextAttribute,
				`${ descendantsPath }.alternateComment.margin.left`
			);
			// remove avatar margin bottom
			unset(
				nextAttribute,
				`${ descendantsPath }.commentAvatar.margin.bottom`
			);

			return nextAttribute;
		},
	},
];

export { kubioMigrations };
