import React, { useEffect, useRef, useState } from 'react';
import { __ } from '@wordpress/i18n';
import { useGoodmeetAdmin } from '../../App/GoodmeetAdminContext';

/**
 * MhubNotice
 *
 * The setup notices on the platform settings screens.
 *
 * Three things were wrong beyond the styling, and they are why this was
 * rewritten rather than restyled:
 *
 * 1. The action was computed and thrown away. getNoticeContent() has always
 *    returned `link` and `linkText`, and the render never used either, so a
 *    notice reading "Configure your credentials" offered no way to do it. It is
 *    rendered now, when there is one to render.
 *
 * 2. Everything looked equally urgent. Missing OAuth credentials means no Zoom
 *    meeting can be created at all; a missing Meeting SDK key means one optional
 *    convenience is unavailable. Both were the same amber slab with the same
 *    warning icon, so stacked together they read as one problem repeated with a
 *    noun swapped. Severity now drives the treatment.
 *
 * 3. The close button was a lie, and invalid markup. The X opened a "dismiss
 *    for..." menu rather than closing anything, and the menu was a div nested
 *    inside the button - interactive content inside a button, which browsers
 *    and screen readers both handle badly. X now dismisses. The durations live
 *    behind their own labelled control beside it.
 */

/*
 * Which notices block the platform and which are merely unfinished.
 *
 * Read as: without this, can somebody still create a meeting on this platform?
 * A missing SDK key costs the in-page join and nothing else, so it is not worth
 * the same colour as credentials that stop the platform working.
 */
const OPTIONAL_NOTICES = [ 'zoom_sdk', 'legacy_redirect' ];

function AlertIcon() {
    return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" focusable="false" aria-hidden="true">
            <path d="M12 8v5" />
            <path d="M12 17h.01" />
            <circle cx="12" cy="12" r="9" />
        </svg>
    );
}

const MhubNotice = ({ notices }) => {
    const { addDismissedNotice } = useGoodmeetAdmin();
    const [dismissingId, setDismissingId] = useState(null);
    const [showOptionsFor, setShowOptionsFor] = useState(null);
    const menuRef = useRef(null);

    const displayNotices = notices || [];

    /*
     * A menu that only closes by clicking its own trigger again is a trap: the
     * usual instinct is to click away or press Escape, and neither did anything.
     */
    useEffect(() => {
        if (!showOptionsFor) return undefined;

        const onDown = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setShowOptionsFor(null);
            }
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setShowOptionsFor(null);
        };

        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);

        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [showOptionsFor]);

    if (displayNotices.length === 0) return null;

    const getNoticeContent = (notice) => {
        // If the notice from PHP already has content, use it!
        if (notice.title && notice.message) {
            return {
                title: notice.title,
                message: notice.message,
                linkText: notice.hasOwnProperty('linkText') ? notice.linkText : __('View Settings', 'goodmeet'),
                link: notice.link || '',
            };
        }

        const id = notice.id;
        const state = notice.state;

        const contents = {
            zoom_oauth: {
                unprepared: {
                    title: __('Zoom Integration Required', 'goodmeet'),
                    message: __('Configure your Server-to-Server OAuth credentials to enable Zoom meeting creation.', 'goodmeet'),
                },
                unconnected: {
                    title: __('Zoom Not Connected', 'goodmeet'),
                    message: __('Your credentials are saved, but the account is not connected. Please authorize from the "Connect" tab.', 'goodmeet'),
                }
            },
            zoom_sdk: {
                unprepared: {
                    title: __('Join In Browser Not Configured', 'goodmeet'),
                    message: __('To allow joining meetings directly on your site, please configure the Zoom Meeting SDK credentials.', 'goodmeet'),
                }
            },
            webex: {
                unprepared: {
                    title: __('Webex Integration Required', 'goodmeet'),
                    message: __('Configure your Webex Auth credentials to start creating Webex meetings.', 'goodmeet'),
                },
                unconnected: {
                    title: __('Webex Not Connected', 'goodmeet'),
                    message: __('Your Webex credentials are saved, but the account is not connected. Please authorize from the "Connect" tab.', 'goodmeet'),
                }
            },
            msteams: {
                unprepared: {
                    title: __('MS Teams Integration Required', 'goodmeet'),
                    message: __('Configure your Microsoft Teams credentials to enable meeting creation.', 'goodmeet'),
                },
                unconnected: {
                    title: __('MS Teams Not Connected', 'goodmeet'),
                    message: __('Your MS Teams credentials are saved, but the account is not connected. Please authorize from the "Connect" tab.', 'goodmeet'),
                }
            },
            google: {
                unprepared: {
                    title: __('Google Meet Integration Required', 'goodmeet'),
                    message: __('Upload your Google Cloud credential JSON file to enable Google Meet sessions.', 'goodmeet'),
                },
                unconnected: {
                    title: __('Google Meet Not Connected', 'goodmeet'),
                    message: __('Your credentials are loaded, but the account is not authorized. Please authorize from the "Connect" tab.', 'goodmeet'),
                }
            },
            legacy_redirect: {
                unprepared: {
                    title: __('Update Redirect URIs', 'goodmeet'),
                    message: __('We have updated the Redirect URIs for Zoom, Webex, and Google Meet to a new standard format. Please check each platform\'s "Connect" tab and update your app settings as shown in the tutorials.', 'goodmeet'),
                    linkText: '',
                    link: '',
                }
            }
        };

        return contents[id]?.[state] || {
            title: __('Notice', 'goodmeet'),
            message: __('Action required.', 'goodmeet'),
            linkText: '',
            link: '',
        };
    };

    const handleDismiss = (id, duration) => {
        setDismissingId(id);
        setShowOptionsFor(null);

        const data = new FormData();
        data.append('action', 'goodmeet_dismiss_notice');
        data.append('nonce', goodmeetMeetingsData.nonce);
        data.append('notice_id', id);
        data.append('duration', duration);

        fetch(goodmeetMeetingsData.ajax_url, {
            method: 'POST',
            body: data,
        })
            .then(response => response.json())
            .then(res => {
                if (res.success) {
                    // Update global state for reactive UI
                    const expiryTime = duration === 'forever' ? -1 : (Date.now() / 1000) + (parseInt(duration) * 86400);
                    addDismissedNotice(id, expiryTime);
                }
                setDismissingId(null);
            })
            .catch(() => {
                setDismissingId(null);
            });
    };

    const toggleOptions = (id) => {
        setShowOptionsFor(prev => prev === id ? null : id);
    };

    return (
        <div className="gmt-notices">
            {displayNotices.map((notice) => {
                const content = getNoticeContent(notice);
                const optional = OPTIONAL_NOTICES.includes(notice.id);
                const optionsVisible = showOptionsFor === notice.id;
                const busy = dismissingId === notice.id;

                return (
                    <div
                        key={notice.id}
                        className={`gmt-note${optional ? ' gmt-note--optional' : ''}${busy ? ' is-dismissing' : ''}`}
                    >
                        <span className="gmt-note__icon" aria-hidden="true">
                            <AlertIcon />
                        </span>

                        <div className="gmt-note__body">
                            <p className="gmt-note__title">{content.title}</p>
                            <p className="gmt-note__msg">{content.message}</p>

                            {/*
                              * The action, which this component has always had
                              * the data for and never showed. Only rendered when
                              * a destination genuinely exists - inventing one
                              * would be worse than the omission it replaces.
                              */}
                            {content.link && content.linkText ? (
                                <a className="gmt-note__action" href={content.link}>
                                    {content.linkText}
                                </a>
                            ) : null}
                        </div>

                        <div className="gmt-note__tools" ref={optionsVisible ? menuRef : null}>
                            {/*
                              * Two controls, because they do two things. The X
                              * closes this now; the clock opens the "remind me
                              * later" choices. One control doing both is what
                              * made the X mean nothing.
                              */}
                            <button
                                type="button"
                                className="gmt-note__btn"
                                aria-label={__('Dismiss options', 'goodmeet')}
                                aria-expanded={optionsVisible}
                                aria-haspopup="menu"
                                disabled={busy}
                                onClick={() => toggleOptions(notice.id)}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" focusable="false" aria-hidden="true">
                                    <circle cx="12" cy="12" r="9" />
                                    <path d="M12 7v5l3 2" />
                                </svg>
                            </button>

                            <button
                                type="button"
                                className="gmt-note__btn"
                                aria-label={__('Dismiss', 'goodmeet')}
                                disabled={busy}
                                onClick={() => handleDismiss(notice.id, '7')}
                            >
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" focusable="false" aria-hidden="true">
                                    <path d="M18 6 6 18" />
                                    <path d="m6 6 12 12" />
                                </svg>
                            </button>

                            {optionsVisible && (
                                <div className="gmt-note__menu" role="menu">
                                    <p className="gmt-note__menu-head">{__('Dismiss for...', 'goodmeet')}</p>

                                    {[
                                        { label: __('7 Days', 'goodmeet'), value: '7' },
                                        { label: __('14 Days', 'goodmeet'), value: '14' },
                                        { label: __('1 Month', 'goodmeet'), value: '30' },
                                        { label: __('Don\'t show again', 'goodmeet'), value: 'forever' }
                                    ].map(opt => (
                                        <button
                                            type="button"
                                            key={opt.value}
                                            role="menuitem"
                                            className="gmt-note__menu-item"
                                            onClick={() => handleDismiss(notice.id, opt.value)}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default MhubNotice;
