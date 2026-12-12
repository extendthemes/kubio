import { withColibriData, withStyledElements } from '@kubio/core';
import { compose } from '@wordpress/compose';
import { withSelect } from '@wordpress/data';
import { useMemo } from '@wordpress/element';

const defaultValue = '&copy; {year} {site-name}.';

const Component = ( props ) => {
	const { computed, StyledElements, siteName } = props;
	const { template } = computed;

	const message = useMemo( () => {
		let msg = template ? template : defaultValue;

		msg = msg
			.replace( /{year}/g, new Date().getFullYear() )
			.replace( /{site-name}/g, siteName );
		msg = `<p>${ msg }</p>`;

		// remove the href to disable the visited state in editor
		return msg.replace( /href=['"](.*?)['"]/gim, '' );
	}, [ template, siteName ] );

	return (
		<StyledElements.Outer>
			<div dangerouslySetInnerHTML={ { __html: message } }></div>
		</StyledElements.Outer>
	);
};

const computed = ( dataHelper ) => {
	const template = dataHelper.getAttribute( 'template' );

	return {
		template,
	};
};

const CopyrightCompose = compose(
	withColibriData( computed ),
	withSelect( ( select ) => {
		const { getEntityRecord } = select( 'core' );

		const siteData =
			getEntityRecord( 'root', '__unstableBase', undefined ) || {};

		return { siteName: siteData.name };
	} ),
	withStyledElements()
);

const Copyright = CopyrightCompose( Component );

export { Copyright };
