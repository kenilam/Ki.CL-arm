import xml.etree.ElementTree as tree

import newton
import numpy as np

from policy import load

ARM = ["yaw", "shoulder", "elbow", "wrist", "roll"]


class Scene:
    def __init__(self, source, worlds, device):
        self.worlds = worlds
        self.model, self.solver = load.load(source, worlds, device)
        self.bodies = load.names(self.model.body_label)
        self.per_world = len(self.bodies) // worlds
        self.state = [self.model.state(), self.model.state()]
        self.control = self.model.control()
        joints = load.names(self.model.joint_label)
        per = self.model.joint_count // worlds
        arm = [joints[:per].index(name) for name in ARM]
        starts, speeds = self.model.joint_q_start.numpy(), self.model.joint_qd_start.numpy()
        self.arm_q = np.array([[starts[world * per + joint] for joint in arm] for world in range(worlds)])
        self.arm_qd = np.array([[speeds[world * per + joint] for joint in arm] for world in range(worlds)])

    def body(self, name, world):
        return world * self.per_world + self.bodies[: self.per_world].index(load.same(name))

    def start(self, qpos, source):
        starts = self.model.joint_q_start.numpy()
        children = self.model.joint_child.numpy()
        q = self.model.joint_q.numpy().copy()
        at = 0
        for body in tree.fromstring(source).iter("body"):
            for joint in body.findall("joint"):
                free = joint.get("type") == "free"
                for world in range(self.worlds):
                    start = starts[int(np.flatnonzero(children == self.body(body.get("name"), world))[0])]
                    if free:
                        # MuJoCo keeps a turn w first, Newton w last.
                        x, y, z, w, i, j, k = qpos[at : at + 7]
                        q[start : start + 7] = [x, y, z, i, j, k, w]
                        continue
                    q[start] = qpos[at]
                at += 7 if free else 1
        self.stand(q)

    def stand(self, q):
        for state in self.state:
            state.joint_q.assign(q)
            state.joint_qd.zero_()
        newton.eval_fk(self.model, self.state[0].joint_q, self.state[0].joint_qd, self.state[0])

    def arm(self):
        return self.state[0].joint_q.numpy()[self.arm_q]

    def place(self, joints):
        q = self.state[0].joint_q.numpy().copy()
        q[self.arm_q] = joints
        self.stand(q)
        self.drive(joints)

    def drive(self, joints):
        self.control.mujoco.ctrl.assign(np.asarray(joints, dtype=np.float32).reshape(-1))

    def step(self, dt):
        self.solver.step(self.state[0], self.state[1], self.control, None, dt)
        self.state.reverse()

    def pose(self, body):
        p = self.state[0].body_q.numpy()[body]
        return {"at": p[:3].tolist(), "turn": [p[6], p[3], p[4], p[5]]}
