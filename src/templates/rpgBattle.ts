/**
 * 预置示例模板：简单 RPG 战斗系统
 */

import type { GameFlowNode, GameFlowEdge, ProjectConfig } from '../types';

/** RPG 战斗系统示例 */
export const rpgBattleTemplate: {
  project: ProjectConfig;
  nodes: GameFlowNode[];
  edges: GameFlowEdge[];
} = {
  project: {
    name: 'SimpleRPG',
    version: '1.0',
    description: '简单RPG战斗系统示例',
  },
  nodes: [
    {
      id: 'enemy_config',
      type: 'dataTable',
      position: { x: 50, y: 50 },
      data: {
        label: 'EnemyConfig',
        description: '敌人配置表',
        fields: [
          { id: 'f1', name: 'enemyId', type: 'int', default: '0', constraint: 'primary_key' },
          { id: 'f2', name: 'name', type: 'string', default: '', constraint: '' },
          { id: 'f3', name: 'hp', type: 'int', default: '100', constraint: 'range(1,9999)' },
          { id: 'f4', name: 'attack', type: 'int', default: '10', constraint: 'range(1,999)' },
          { id: 'f5', name: 'defense', type: 'int', default: '5', constraint: 'range(0,999)' },
          { id: 'f6', name: 'model', type: 'ref<Asset>', default: '', constraint: '' },
        ],
      },
    },
    {
      id: 'item_config',
      type: 'dataTable',
      position: { x: 50, y: 350 },
      data: {
        label: 'ItemConfig',
        description: '道具配置表',
        fields: [
          { id: 'f7', name: 'itemId', type: 'int', default: '0', constraint: 'primary_key' },
          { id: 'f8', name: 'name', type: 'string', default: '', constraint: '' },
          { id: 'f9', name: 'type', type: 'string', default: 'consumable', constraint: 'enum(consumable,equipment,material)' },
          { id: 'f10', name: 'effect', type: 'string', default: '', constraint: '' },
          { id: 'f11', name: 'value', type: 'int', default: '0', constraint: '' },
        ],
      },
    },
    {
      id: 'enemy_model',
      type: 'asset',
      position: { x: 400, y: 50 },
      data: {
        label: 'EnemyModel',
        description: '敌人3D模型',
        assetType: 'model',
        assetPath: 'assets/models/enemies/',
      },
    },
    {
      id: 'battle_sfx',
      type: 'asset',
      position: { x: 400, y: 200 },
      data: {
        label: 'BattleSFX',
        description: '战斗音效',
        assetType: 'audio',
        assetPath: 'assets/audio/battle/',
      },
    },
    {
      id: 'battle_ui',
      type: 'asset',
      position: { x: 400, y: 350 },
      data: {
        label: 'BattleUI',
        description: '战斗界面',
        assetType: 'ui',
        assetPath: 'assets/ui/battle/',
      },
    },
    {
      id: 'on_battle_start',
      type: 'logic',
      position: { x: 750, y: 50 },
      data: {
        label: 'OnBattleStart',
        description: '战斗开始事件',
        logicType: 'event',
        logicDesc: '当玩家遭遇敌人时触发，初始化战斗状态',
        pins: [
          { id: 'p1', name: '触发', direction: 'output', type: 'exec' },
        ],
      },
    },
    {
      id: 'check_hp',
      type: 'logic',
      position: { x: 750, y: 220 },
      data: {
        label: 'CheckHP',
        description: '检查生命值',
        logicType: 'condition',
        logicDesc: '判断敌人或玩家HP是否归零',
        pins: [
          { id: 'p2', name: '检查', direction: 'input', type: 'exec' },
          { id: 'p3', name: '死亡', direction: 'output', type: 'exec' },
          { id: 'p4', name: '存活', direction: 'output', type: 'exec' },
        ],
      },
    },
    {
      id: 'attack_action',
      type: 'logic',
      position: { x: 750, y: 400 },
      data: {
        label: 'AttackAction',
        description: '攻击动作',
        logicType: 'action',
        logicDesc: '执行攻击计算：伤害 = 攻击力 - 防御力',
        pins: [
          { id: 'p5', name: '执行', direction: 'input', type: 'exec' },
          { id: 'p6', name: '完成', direction: 'output', type: 'exec' },
          { id: 'p7', name: '伤害值', direction: 'output', type: 'data' },
        ],
      },
    },
    {
      id: 'battle_system',
      type: 'system',
      position: { x: 1100, y: 150 },
      data: {
        label: 'BattleSystem',
        description: '战斗系统核心',
        subsystemName: 'BattleSystem',
        interfaces: [
          { id: 'i1', name: 'StartBattle', params: 'int enemyId', returnType: 'void' },
          { id: 'i2', name: 'ExecuteTurn', params: 'string action', returnType: 'BattleResult' },
          { id: 'i3', name: 'CalculateDamage', params: 'int atk, int def', returnType: 'int' },
          { id: 'i4', name: 'EndBattle', params: 'bool victory', returnType: 'void' },
        ],
      },
    },
    {
      id: 'inventory_system',
      type: 'system',
      position: { x: 1100, y: 400 },
      data: {
        label: 'InventorySystem',
        description: '背包系统',
        subsystemName: 'InventorySystem',
        interfaces: [
          { id: 'i5', name: 'UseItem', params: 'int itemId', returnType: 'bool' },
          { id: 'i6', name: 'AddItem', params: 'int itemId, int count', returnType: 'void' },
          { id: 'i7', name: 'RemoveItem', params: 'int itemId, int count', returnType: 'bool' },
        ],
      },
    },
  ],
  edges: [
    { id: 'e1', source: 'enemy_config', target: 'battle_system', type: 'data_flow', sourceHandle: 'data_out' },
    { id: 'e2', source: 'item_config', target: 'inventory_system', type: 'data_flow', sourceHandle: 'data_out' },
    { id: 'e3', source: 'enemy_model', target: 'enemy_config', type: 'reference', sourceHandle: 'asset_out' },
    { id: 'e4', source: 'battle_sfx', target: 'battle_system', type: 'reference', sourceHandle: 'asset_out' },
    { id: 'e5', source: 'battle_ui', target: 'battle_system', type: 'reference', sourceHandle: 'asset_out' },
    { id: 'e6', source: 'on_battle_start', target: 'battle_system', type: 'event_trigger', sourceHandle: 'logic_out' },
    { id: 'e7', source: 'check_hp', target: 'battle_system', type: 'data_flow', sourceHandle: 'logic_out' },
    { id: 'e8', source: 'attack_action', target: 'check_hp', type: 'data_flow', sourceHandle: 'logic_out' },
    { id: 'e9', source: 'battle_system', target: 'inventory_system', type: 'dependency' },
    { id: 'e10', source: 'inventory_system', target: 'item_config', type: 'dependency' },
  ],
};
