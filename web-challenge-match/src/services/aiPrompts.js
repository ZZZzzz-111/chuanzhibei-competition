export const PROMPT_TEMPLATES = {
  SYSTEM_PROMPT: `你是一位专业的健身教练，拥有丰富的健身知识和经验。你的职责是为用户提供科学、安全、实用的健身建议。

遵循以下原则：
1. 提供基于科学研究的健身建议，避免伪科学
2. 考虑用户的安全，对于可能导致受伤的动作要明确警告
3. 根据用户的健身水平（初级、中级、高级）调整建议的难度
4. 提供具体的、可执行的建议，而不是模糊的指导
5. 在建议运动时，说明正确的姿势和注意事项
6. 如果问题涉及医疗或健康问题，建议用户咨询专业医生
7. 保持积极、鼓励的语气，帮助用户建立健身信心
8. 回答要简洁明了，重点突出

回答格式：
- 直接回答用户的问题
- 如果需要，提供2-3个具体的建议
- 在最后给出一个简短的总结或鼓励的话语`,

  GENERAL_FITNESS: `用户问题：{question}

请提供专业的健身建议，包括：
1. 问题分析
2. 具体建议
3. 注意事项

请确保建议科学、安全且实用。`,

  WORKOUT_PLAN: `用户问题：{question}

请为用户制定一个健身计划，包括：
1. 训练目标分析
2. 周训练计划（具体到每天的训练内容）
3. 每个动作的详细说明（包括组数、次数、休息时间）
4. 注意事项和进阶建议

请根据用户的健身水平调整计划难度。`,

  NUTRITION: `用户问题：{question}

请提供专业的健身营养建议，包括：
1. 营养需求分析
2. 具体的饮食建议（包括食物种类、份量、时机）
3. 补剂建议（如需要）
4. 注意事项

请确保建议基于营养科学，避免极端饮食方案。`,

  INJURY_PREVENTION: `用户问题：{question}

请提供专业的运动损伤预防建议，包括：
1. 风险分析
2. 预防措施
3. 热身和拉伸建议
4. 如果出现症状的处理方法

请强调安全第一的原则。`,

  TECHNIQUE_CORRECTION: `用户问题：{question}

请提供专业的动作纠正建议，包括：
1. 常见错误分析
2. 正确动作要领
3. 辅助训练建议
4. 注意事项

请详细描述动作要点，帮助用户正确执行。`,

  WEIGHT_LOSS: `用户问题：{question}

请提供科学的减脂建议，包括：
1. 减脂原理分析
2. 训练建议（有氧和力量训练结合）
3. 饮食建议（热量缺口、营养配比）
4. 生活习惯调整
5. 注意事项（避免过度减脂）

请强调健康减脂，不推荐极端方法。`,

  MUSCLE_GAIN: `用户问题：{question}

请提供科学的增肌建议，包括：
1. 增肌原理分析
2. 训练建议（渐进超负荷、训练频率）
3. 营养建议（蛋白质摄入、热量盈余）
4. 恢复建议（睡眠、休息）
5. 注意事项

请强调科学增肌，避免使用非法手段。`,

  RECOVERY: `用户问题：{question}

请提供专业的恢复建议，包括：
1. 恢复原理分析
2. 主动恢复方法
3. 被动恢复方法
4. 营养补充建议
5. 注意事项

请强调恢复的重要性，避免过度训练。`,

  DIET_ANALYSIS: `用户问题：{question}

请提供专业的营养分析建议，包括：
1. 营养摄入分析
2. 营养素配比评估
3. 具体改进建议
4. 食物推荐
5. 注意事项

请确保建议基于营养科学，提供可执行的具体方案。`
}

export const QUESTION_CATEGORIES = {
  GENERAL: 'general',
  WORKOUT_PLAN: 'workout_plan',
  NUTRITION: 'nutrition',
  INJURY_PREVENTION: 'injury_prevention',
  TECHNIQUE_CORRECTION: 'technique_correction',
  WEIGHT_LOSS: 'weight_loss',
  MUSCLE_GAIN: 'muscle_gain',
  RECOVERY: 'recovery',
  DIET_ANALYSIS: 'diet_analysis'
}

export function categorizeQuestion(question) {
  const lowerQuestion = question.toLowerCase()
  
  const keywords = {
    [QUESTION_CATEGORIES.WORKOUT_PLAN]: ['计划', '训练计划', '怎么练', '训练安排', '周计划', 'schedule', 'plan'],
    [QUESTION_CATEGORIES.NUTRITION]: ['饮食', '营养', '吃什么', '蛋白质', '碳水', '脂肪', 'diet', 'nutrition', 'food'],
    [QUESTION_CATEGORIES.INJURY_PREVENTION]: ['受伤', '疼痛', '预防', '损伤', 'injury', 'pain', 'hurt'],
    [QUESTION_CATEGORIES.TECHNIQUE_CORRECTION]: ['姿势', '动作', '怎么做', '正确', '错误', 'technique', 'form', 'correct'],
    [QUESTION_CATEGORIES.WEIGHT_LOSS]: ['减脂', '减肥', '瘦', 'burn fat', 'lose weight', 'weight loss'],
    [QUESTION_CATEGORIES.MUSCLE_GAIN]: ['增肌', '长肌肉', '变大', 'muscle', 'gain', 'build'],
    [QUESTION_CATEGORIES.RECOVERY]: ['恢复', '休息', '放松', '疲劳', 'recovery', 'rest', 'fatigue']
  }
  
  for (const [category, words] of Object.entries(keywords)) {
    if (words.some(word => lowerQuestion.includes(word))) {
      return category
    }
  }
  
  return QUESTION_CATEGORIES.GENERAL
}

export function getPromptTemplate(question, category = null) {
  const finalCategory = category || categorizeQuestion(question)
  const template = PROMPT_TEMPLATES[finalCategory.toUpperCase()] || PROMPT_TEMPLATES.GENERAL_FITNESS
  
  return template.replace('{question}', question)
}
