import './economy.js';
import { connectGameServices } from '../../../../platforms/competition/game-bootstrap.js';
globalThis.SmallGamesServices ||= connectGameServices();
