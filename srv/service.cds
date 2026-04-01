service MyNotifService { 
    function createNotificationType() returns String;
    function sendNotificationwithplugin() returns String;

 action ExecuteAction(
        ActionId       : String,
        NotificationId : String,
        RecipientId    : String
    ) returns {
        Success : Boolean;   // ← keep the SAP typo
        message  : String;
    };
}