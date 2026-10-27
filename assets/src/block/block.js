
const { InspectorControls } = wp.blockEditor;
const { registerBlockType } = wp.blocks;
const { __ } = wp.i18n;

const { Fragment, useState, useEffect } = wp.element;
const { PanelBody, TextControl, RangeControl, CheckboxControl, SelectControl } = wp.components;
import './blocks.scss';
import axios from 'axios';
const config = Object.assign({}, window.goodmeetGutenbergData);

// GoodMeet "Embedded Meet" mark (docs/brand/logo/goodmeet-icon.svg).
const BlockIcon = () => (
    <svg width="24" height="24" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
        <g transform="translate(100 100) scale(1.15) translate(-99.5 -100)">
            <rect x="22" y="52" width="112" height="96" rx="28" fill="#188038" />
            <rect x="48" y="70" width="56" height="60" rx="15" fill="#FFFFFF" />
            <path d="M138 92 L172 72 V128 L138 108 Z" fill="#FBBC04" stroke="#FBBC04" strokeWidth="10" strokeLinejoin="round" />
        </g>
    </svg>
);

const formatDateTime = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' };
    return new Date(dateString).toLocaleString(undefined, options);
};

const GoogleMeetBlockEdit = (props) => {
    const { attributes, setAttributes } = props;
    const { linkOnly, selectedMeeting } = attributes;
    const [loading, setLoading] = useState(true);
    const [meetings, setMeetings] = useState([]);
    const [meetingOptions, setMeetingOptions] = useState([]);


    useEffect(() => {
        const fetchData = async () => {
            try {
                const formData = new FormData();
                formData.append('action', 'goodmeet_google_meeting_list');
                formData.append('nonce', config.nonce);

                const response = await axios.post(config.ajax_url, formData);

                if (response.data.success) {
                    if (Array.isArray(response.data.data)) {
                        setMeetings(response.data.data);

                        const googleMeetings = response.data.data.map(meeting => ({
                            label: meeting.summary,
                            value: meeting.id,
                        }));

                        const meetingsWithDefaultOption = [
                            { label: __('--Select a meeting--', 'goodmeet'), value: '' },
                            ...googleMeetings,
                        ];


                        setMeetingOptions(meetingsWithDefaultOption);
                    }                   
                } else {
                    console.log(response.data.data);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleMeetingChange = (selectedValue) => {
        const selected = meetings.find(meeting => meeting.id === selectedValue);
        setAttributes({ selectedMeeting: selected });
    };

    return (
        <Fragment>
            <InspectorControls>
                <PanelBody title={__('Settings', 'goodmeet')} initialOpen={true}>
                    <CheckboxControl
                        label={__('Link Only ?', 'goodmeet')}
                        checked={linkOnly}
                        onChange={(val) => setAttributes({ linkOnly: val })}
                    />
                    <SelectControl
                        label={__('Select A Meeting', 'goodmeet')}
                        value={selectedMeeting ? selectedMeeting.id : ''}
                        options={meetingOptions}
                        onChange={handleMeetingChange}
                    />
                </PanelBody>
            </InspectorControls>
            <div>
                <h3>{__('Show Direct Google Meeting', 'goodmeet')}</h3>

                { selectedMeeting && linkOnly ? (
                    <a className="goodmeet-join_btn" href={selectedMeeting.hangoutLink} target="_blank" rel="noopener noreferrer">
                       {__('Join meeting', 'goodmeet')}
                    </a>
                ) : (
                     selectedMeeting && (
                        <table className="goodmeet-table">
                           <tbody>
                                <tr>
                                    <td>{__('Meeting ID', 'goodmeet')}</td>
                                    <td>{selectedMeeting.id}</td>
                                </tr>
                                <tr>
                                    <td>{__('Topic', 'goodmeet')}</td>
                                    <td>{selectedMeeting.summary}</td>
                                </tr>
                                <tr>
                                    <td>{__('Start Time', 'goodmeet')}</td>
                                    <td>{formatDateTime(selectedMeeting.start.dateTime)}</td>
                                </tr>
                                <tr>
                                    <td>{__('Timezone', 'goodmeet')}</td>
                                    <td>{selectedMeeting.start.timeZone}</td>
                                </tr>
                                <tr>
                                    <td>{__('Join Link', 'goodmeet')}</td>
                                    <td><a href={selectedMeeting.hangoutLink} target="_blank" rel="noopener noreferrer">{__('Join', 'goodmeet')}</a></td>
                                </tr>
                            </tbody>
                        </table>
                    )
                )}
            </div>
        </Fragment>
    );
};

// Register GoogleMeet block
registerBlockType('goodmeet/googlemeet', {
    title: __('Google Meet (goodmeet)'),
    icon: BlockIcon,
    category: 'embed',
    attributes: {
        linkOnly: {
            type: 'boolean',
            default: false,
        },
        selectedMeeting: {
            type: 'object',
            default: null,
        },
    },
    keywords: [
        __('google', 'goodmeet'),
        __('meet', 'goodmeet'),
        __('video', 'goodmeet'),
        __('conference', 'goodmeet'),
        __('meeting', 'goodmeet'),
        __('goodmeet', 'goodmeet'),
    ],
   
    edit: GoogleMeetBlockEdit,
    save: (props) => {
        const { linkOnly, selectedMeeting } = props.attributes;
        return (
            <div>

            { selectedMeeting && linkOnly ? (
                <a className="goodmeet-join_btn" href={selectedMeeting.hangoutLink} target="_blank" rel="noopener noreferrer">
                    {__('Join meeting', 'goodmeet')}
                </a>
            ) : (
                 selectedMeeting && (
                    <table className="goodmeet-table">
                        <tbody>
                            <tr>
                                <td>{__('Meeting ID', 'goodmeet')}</td>
                                <td>{selectedMeeting.id}</td>
                            </tr>
                            <tr>
                                <td>{__('Topic', 'goodmeet')}</td>
                                <td>{selectedMeeting.summary}</td>
                            </tr>
                            <tr>
                                <td>{__('Start Time', 'goodmeet')}</td>
                                <td>{formatDateTime(selectedMeeting.start.dateTime)}</td>
                            </tr>
                            <tr>
                                <td>{__('Timezone', 'goodmeet')}</td>
                                <td>{selectedMeeting.start.timeZone}</td>
                            </tr>
                            <tr>
                                <td>{__('Join Link', 'goodmeet')}</td>
                                <td><a href={selectedMeeting.hangoutLink} target="_blank" rel="noopener noreferrer">{__('Join', 'goodmeet')}</a></td>
                            </tr>
                        </tbody>
                    </table>
                )
            )}
        </div>
        );
    },
});
