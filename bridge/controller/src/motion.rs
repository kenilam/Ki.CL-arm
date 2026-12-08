//! A straight pad move under way. Mirrors `client/src/controller/motion.ts`.

use crate::constants::LINE;
use crate::kinematics::shortest;
use crate::types::{Ease, Instruction, Point, Pose};

/// How long the move is, how far along, and the turn made over it; and how far the swing it is part of went before it and goes on after it, so it eases only where the pad stands still.
#[derive(Clone, Debug)]
pub struct Segment {
    pub from: Pose,
    pub to: Pose,
    pub ease: Ease,
    pub length: f64,
    pub travelled: f64,
    pub turn: f64,
    pub before: f64,
    pub after: f64,
}

fn distance(a: &Point, b: &Point) -> f64 {
    ((b.x - a.x).powi(2) + (b.y - a.y).powi(2) + (b.z - a.z).powi(2)).sqrt()
}

/// How fast to move along a line, given how far the pad has come since it last stood still and how far it goes before it next does (D133). At an end in contact with a case it eases to and from `LINE.slow` over `LINE.near`, so it meets one gently and lifts it out gently; at a free end it speeds up and slows down at a steady `LINE.ramp`, so a case it carries is not jolted. Swings run on into each other at speed, so only the ends of the whole swing slow.
fn speed(segment: &Segment) -> f64 {
    let top = if segment.ease == Ease::Swing { LINE.swing } else { LINE.fast };
    let eased = |gap: f64| {
        let share = (gap / LINE.near).clamp(0.0, 1.0);

        LINE.slow + (top - LINE.slow) * share * share * (3.0 - 2.0 * share)
    };
    let ramped = |gap: f64| top.min((LINE.slow.powi(2) + 2.0 * LINE.ramp * gap).sqrt());
    let at = |contact: bool, gap: f64| if contact { eased(gap.max(0.0)) } else { ramped(gap.max(0.0)) };

    at(segment.ease == Ease::Leave, segment.before + segment.travelled)
        .min(at(segment.ease == Ease::Arrive, segment.length - segment.travelled + segment.after))
}

/// How far a swing goes on past instruction `step` through the swings after it, before the pad stands still.
pub fn ahead(instructions: &[Instruction], step: usize) -> f64 {
    instructions
        .iter()
        .skip(step)
        .zip(instructions.iter().skip(step + 1))
        .map_while(|pair| match pair {
            (
                Instruction::Move { to: now, ease: Ease::Swing },
                Instruction::Move { to: next, ease: Ease::Swing },
            ) => Some(distance(&now.at, &next.at)),
            _ => None,
        })
        .sum()
}

pub fn begin(from: Pose, to: Pose, ease: Ease, before: f64, after: f64) -> Segment {
    Segment {
        from,
        to,
        ease,
        length: distance(&from.at, &to.at),
        travelled: 0.0,
        turn: shortest(from.facing, to.facing),
        before,
        after,
    }
}

/// The segment `dt` seconds further on.
pub fn advance(segment: &mut Segment, dt: f64) {
    let step = speed(segment) * dt;

    segment.travelled = segment.length.min(segment.travelled + step);
}

/// Where the pad is sent this step: along the line, turning as it goes.
pub fn pose(segment: &Segment) -> Pose {
    let share = if segment.length > 0.0 { segment.travelled / segment.length } else { 1.0 };
    let (from, to) = (&segment.from, &segment.to);

    Pose {
        at: Point {
            x: from.at.x + (to.at.x - from.at.x) * share,
            y: from.at.y + (to.at.y - from.at.y) * share,
            z: from.at.z + (to.at.z - from.at.z) * share,
        },
        facing: from.facing + segment.turn * share,
    }
}

pub fn finished(segment: &Segment) -> bool {
    segment.travelled >= segment.length
}
