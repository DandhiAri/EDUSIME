import { Router } from "express"
import UserRoutes from "./user-route"
import ClassRoutes from "./classroom-route"
import TeacherRoutes from "./teacher-route"
import StudentRoutes from "./student-route"
import SchoolReportRoutes from "./schoolReport-route"
import ScheduleRoutes from "./schedule-route";
import SubjectRoutes from "./subject-route";
import DetailReportRoutes from "./detailReport-route";
import AttendenceRoutes from "./attendence-route";
import SchoolYearRoutes from "./schoolYear-route";
import { authenticate, requireRole } from "../middleware/auth";
// import { login, me } from "../controllers/authController";
import AuthRotes from "./auth-route";

const router = Router()
// router.post("/login", login)
// router.get("/me",authenticate,me)

router.use("/auth", AuthRotes);
router.use("/users", authenticate, requireRole("admin") ,UserRoutes);
router.use("/classrooms", authenticate, requireRole("admin","guru"),ClassRoutes);
router.use("/teachers", authenticate, requireRole("admin"), TeacherRoutes)
router.use("/students", authenticate, requireRole("admin","guru"), StudentRoutes)
router.use("/schoolReports",authenticate, requireRole("admin","guru"), SchoolReportRoutes);
router.use("/schedules",authenticate, requireRole("admin", "guru"),ScheduleRoutes);
router.use("/schoolYears",authenticate,requireRole("admin"),SchoolYearRoutes);
router.use("/subjects",authenticate, requireRole("admin"), SubjectRoutes);
router.use("/detailReports",authenticate, requireRole("admin"), DetailReportRoutes);
router.use("/attendence",authenticate, requireRole("admin"), AttendenceRoutes);
export default router;