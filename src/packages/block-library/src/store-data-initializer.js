import { reactRender } from '@kubio/core';
import { useEffect } from '@wordpress/element';
import { useContactFormApi } from './contact-form/use-contact-form-api';


const StoreDataInitilizer = () => {
	const { init: initContactForm } = useContactFormApi();
	useEffect( () => {
		initContactForm();
	}, [] );
	return <></>;
};

const initialize = () => {
	const container = document.createElement( 'div' );
	reactRender( <StoreDataInitilizer />, container );
};

export default initialize;
