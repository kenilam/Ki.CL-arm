import * as arm from 'arm/model/arm';
import * as chain from 'arm/model/description/chain';
import * as closed from 'arm/model/solvers/arm';

const LINK = closed.lengths({ description: arm.MODEL });

const REACH = arm.MODEL.reach;

const REST = chain.toArm(arm.MODEL.rest);

export { LINK, REACH, REST };
