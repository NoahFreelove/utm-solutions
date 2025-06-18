import { Router } from "express";
import { getNotifications, readNotification, readAllNotifications, getUnreadNotificationCount } from "../controllers/notifications_controller.js";

const router = Router();


router.get('/', getNotifications);
router.get('/unread/count', getUnreadNotificationCount);
router.patch('/read/:id', readNotification);
router.patch('/read_all', readAllNotifications);

export default router;