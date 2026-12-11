import _ from 'lodash';
import { FLUENT_BOOKING_PLUGIN_SLUG, getPluginLabelBySlug } from '../config';
import { useGenericPlugin } from './use-generic-plugin';

import { Log } from '@kubio/log';
import apiFetch from '@wordpress/api-fetch';
import { __, sprintf } from '@wordpress/i18n';
import { addQueryArgs } from '@wordpress/url';

const useFluentBooking = () => {
	return useGenericPlugin( {
		pluginPath: 'fluentBooking',
		pluginSlug: FLUENT_BOOKING_PLUGIN_SLUG,
		listApiPath: '/kubio/v1/get_fluent_events',
		initApiPath: '/kubio/v1/prepare_fluent_booking_plugin',
		onCustomInitFunc,
	} );
};

const onCustomInitFunc = async ( {
	inited,
	onSetPluginInited,
	fetchItemsList,
	createSuccessNotice,
	createErrorNotice,
	initApiPath,
} ) => {
	if ( inited ) {
		return await fetchItemsList();
	}

	try {
		await apiFetch( {
			path: addQueryArgs( initApiPath ),
			method: 'POST',
		} );

		const calendars = await getFluentCalendars();
		if ( ! _.isEmpty( calendars ) ) {
			const items = await fetchItemsList();
			//mark the init so it does not do it multiple times
			onSetPluginInited( items );
			return items;
		}

		const calendar = await createFluentCalendar();

		if ( calendar?.slot?.id ) {
			const calendarSlots = [ calendar.slot ];

			const fluentEvents = calendarSlots.map( ( slot ) => ( {
				label: slot.title,
				value: slot.id,
			} ) );
			createSuccessNotice(
				sprintf(
					// translators: %s is the plugin label
					__( 'Setup for plugin: "%s" is complete!', 'kubio' ),
					getPluginLabelBySlug( FLUENT_BOOKING_PLUGIN_SLUG )
				)
			);
			onSetPluginInited( fluentEvents );
			return fluentEvents;
		}
	} catch ( e ) {
		Log.error( e );
		createErrorNotice(
			sprintf(
				// translators: %s is the plugin label
				__(
					'Encountered an error while doing initial setup for the plugin: "%s"',
					'kubio'
				),
				getPluginLabelBySlug( FLUENT_BOOKING_PLUGIN_SLUG )
			)
		);
		return [];
	}

	return [];
};
export const getFluentCalendars = async () => {
	const res = await apiFetch( {
		path: addQueryArgs( '/fluent-booking/v2/calendars' ),
	} );
	return res?.calendars?.data || null;
};

export const fluentBookingSampleCalendar = {
	author_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	slot: {
		status: 'active',
		// translators: title of a sample booking event: an appointment where the visitor can schedule a meeting with the site owner
		title: __( `Meet with us`, 'kubio' ),
		duration: '30',
		event_type: 'single',
		availability_type: 'existing_schedule',
		schedule_type: 'weekly_schedules',
		weekly_schedules: {
			mon: {
				enabled: 'true',
				slots: [
					{
						start: '09:00',
						end: '17:00',
					},
				],
			},
			tue: {
				enabled: 'true',
				slots: [
					{
						start: '09:00',
						end: '17:00',
					},
				],
			},
			wed: {
				enabled: 'true',
				slots: [
					{
						start: '09:00',
						end: '17:00',
					},
				],
			},
			thu: {
				enabled: 'true',
				slots: [
					{
						start: '09:00',
						end: '17:00',
					},
				],
			},
			fri: {
				enabled: 'true',
				slots: [
					{
						start: '09:00',
						end: '17:00',
					},
				],
			},
			sat: {
				enabled: 'false',
			},
			sun: {
				enabled: 'false',
			},
		},
		location_settings: [
			{
				type: 'in_person_guest',
				title: 'In Person (Attendee Address)',
			},
		],
	},
};

export const createFluentCalendar = async () => {
	return await apiFetch( {
		path: addQueryArgs( '/fluent-booking/v2/calendars' ),
		method: 'POST',
		data: {
			calendar: fluentBookingSampleCalendar,
		},
	} );
};

export { useFluentBooking };
