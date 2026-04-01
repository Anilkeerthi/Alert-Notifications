const cds = require('@sap/cds');
const { executeHttpRequest } = require('@sap-cloud-sdk/http-client');
const { getDestination } = require('@sap-cloud-sdk/connectivity');
const { buildHeadersForDestination } = require("@sap-cloud-sdk/connectivity");
const NOTIFICATIONS_API_ENDPOINT = "/v2/NotificationType.svc/NotificationTypes";
module.exports = cds.service.impl(async function () {
    this.on('createNotificationType', async (req) => {
        const destination = await getDestination({
            destinationName: "Notification_Destination"
        });
        console.log("destination", destination)

        const csrfHeaders = await buildHeadersForDestination(destination, {
            url: NOTIFICATIONS_API_ENDPOINT,
        });
        console.log("csrfHeaders", csrfHeaders)

        await executeHttpRequest(destination, {
            method: "POST",
            url: NOTIFICATIONS_API_ENDPOINT,
            data: {
                NotificationTypeKey: "AlertNotifications/Notification",
                NotificationTypeVersion: "0.7",
                Templates: [
                    {
                        Language: "EN",
                        TemplatePublic: "A Testing!",
                        TemplateSensitive: "Leave Request by {{requester_email}} from {{from}} to {{to}}",
                        TemplateGrouped: "You have {{_group_count}} leave request(s) for approval",
                        TemplateLanguage: "Mustache",
                        Subtitle: "Testing",
                        Description: "Leave Request notification",
                        EmailSubject: "There is a Leave Request",
                        EmailText: "This is a Leave Request. It needs your attention",
                        EmailHtml: "<html><body><p>This is a Leave Request. It needs your attention To Anil Keerthi</p></body></html>"
                        // EmailHtml: "&lt;html&gt;&lt;body&gt;&lt;p&gt;This is a Leave Request. It needs your attention&lt;/p&gt;&lt;/body&gt;&lt;/html&gt;",
                    }

                ],
                Actions: [
                    {
                        ActionId: "AcceptLeaveRequest",
                        Language: "EN",
                        ActionText: "Accept",
                        GroupActionText: "Accept All",
                        Nature: "POSITIVE",

                    },
                    {
                        ActionId: "RejectLeaveRequest",
                        Language: "EN",
                        ActionText: "Reject",
                        GroupActionText: "Reject All",
                        Nature: "NEGATIVE",

                    }
                ],
                DeliveryChannels: [
                    {
                        Type: "MAIL",
                        Enabled: true
                    }
                ],
            },
            headers: csrfHeaders,
        });

        return "Notification type created successfully";
    });
    this.on("sendNotificationwithplugin", async (req) => {
        let alert = await cds.connect.to('notifications')
        console.log(alert)

        alert.notify({
            OriginId: "Custom_App",
            NotificationTypeKey: "Notification",
            NotificationTypeVersion: "0.6",
            Priority: "Low",
            //Severity: "INFO",
            Properties: [
                {
                    Key: "requester_email",
                    Value: "j.doe@company.com",
                    Language: "EN",
                    Type: "String",
                    //IsSensitive: false
                },
                {
                    Key: "from",
                    Value: "2026-03-10",
                    Language: "EN",
                    Type: "String",
                    //IsSensitive: true
                },
                {
                    Key: "to",
                    Value: "2026-03-15",
                    Language: "EN",
                    Type: "String",
                    //IsSensitive: true
                }
            ],
            Recipients: [
                {
                    "RecipientId": "jaheerpasha100@gmail.com"
                }
            ]
        });
        return "success";
    });

    this.on('ExecuteAction', async (req) => {
        const { ActionId, NotificationId, RecipientId } = req.data;

        console.log(`=== ACTION CALLBACK ===`);
        console.log(`ActionId     : ${ActionId}`);
        console.log(`NotificationId: ${NotificationId}`);
        console.log(`RecipientId  : ${RecipientId}`);

        try {
            if (ActionId === "AcceptLeaveRequest") {

               
                console.log(`Leave request ACCEPTED by ${RecipientId}`);

                return {
                    Success: true,   // ← SAP's API has this typo — keep it as-is
                    message: "Leave request accepted successfully. The requester has been notified."
                };

            } else if (ActionId === "RejectLeaveRequest") {

               
                console.log(`Leave request REJECTED by ${RecipientId}`);

                return {
                    Success: true,
                    MessageText: "Leave request rejected. The requester has been notified."
                };

            } else {
                console.warn(`Unknown ActionId received: ${ActionId}`);
                return {
                    Success: false,
                    MessageText: `Unknown action: ${ActionId}`
                };
            }

        } catch (err) {
            console.error("Error handling notification action:", err);
            return {
                Success: false,
                MessageText: "An error occurred while processing your action. Please try again."
            };
        }
    });

});