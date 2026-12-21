// Share the actual native build's scene, resource bundle and transitive imports.
import { stageProject } from '../../../../platforms/creator-club/stage.mjs';
const { stage } = await stageProject('chase-thief', 'wechatgame');
console.log('微信小游戏 Creator 工程已就绪', stage);
