/**
 * 文件导出工具
 * 支持 YAML 和 JSON 格式导出
 */

import YAML from 'yaml';
import type { IRProject } from '../types';

/** 导出为 YAML 字符串 */
export function exportToYAML(ir: IRProject): string {
  return YAML.stringify(ir);
}

/** 导出为 JSON 字符串 */
export function exportToJSON(ir: IRProject): string {
  return JSON.stringify(ir, null, 2);
}
