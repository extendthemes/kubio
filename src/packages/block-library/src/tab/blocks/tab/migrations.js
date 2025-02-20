import { cloneDeep, get, isObject, set, unset } from 'lodash';

const kubioMigrations = [
	// move style from content to wrapper to reduce selector specificity
	// http://mantis.extendstudio.net/view.php?id=42554
	{
		id: 1,
		handleAttributes: ( oldAttributes ) => {
			const descendantsPath = 'kubio.style.descendants';
			const contentTypoHolders = get(
				oldAttributes,
				`${ descendantsPath }.content.typography.holders`
			);
			if ( isObject( contentTypoHolders ) ) {
				const nextAttributes = cloneDeep( oldAttributes );
				unset(
					nextAttributes,
					`${ descendantsPath }.content.typography.holders`
				);
				set(
					nextAttributes,
					`${ descendantsPath }.outer.typography.holders`,
					contentTypoHolders
				);

				return nextAttributes;
			}

			return oldAttributes;
		},
	},
];

export { kubioMigrations };
