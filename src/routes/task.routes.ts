import { Router } from "express";
import { listTasks, create, update, remove } from "../controllers/task.controller";
import { authenticate } from "../middleware/auth.middleware";
import {
  validate,
  createTaskSchema,
  updateTaskSchema,
} from "../middleware/validate.middleware";

const router = Router();

router.use(authenticate);

router.get("/", listTasks);
router.post("/", validate(createTaskSchema), create);
router.put("/:id", validate(updateTaskSchema), update);
router.delete("/:id", remove);

export default router;
