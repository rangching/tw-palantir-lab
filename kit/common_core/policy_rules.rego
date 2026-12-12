package tw.palantir.ontology.authz

import rego.v1

default allow := false

clearance_rank := {
    "PUBLIC": 1,
    "INTERNAL": 2,
    "SENSITIVE": 3,
    "RESTRICTED": 4,
}

# 規則 1：ABAC 機敏等級與角色驗證
has_valid_clearance if {
    clearance_rank[input.actor.clearance] >= clearance_rank[input.resource.classification]
}

has_authorized_role if {
    input.actor.role in input.action.allowed_roles
}

# 規則 2：目的限制（Purpose Limitation，符合《個人資料保護法》特定目的外利用禁止）
purpose_permitted if {
    input.context.purpose in input.resource.allowed_purposes
    input.context.purpose in input.action.allowed_purposes
}

# 規則 3：人類在環（HITL，符合《人工智慧基本法》人類自主與問責原則）
hitl_satisfied if {
    not input.action.requires_hitl
}

hitl_satisfied if {
    input.action.requires_hitl
    input.context.is_human_verified == true
    not input.context.ai_auto_commit
}

allow if {
    has_valid_clearance
    has_authorized_role
    purpose_permitted
    hitl_satisfied
}

deny_reasons contains msg if {
    not has_valid_clearance
    msg := sprintf("機敏等級不足: 需要 %s, 目前 %s", [input.resource.classification, input.actor.clearance])
}

deny_reasons contains msg if {
    not has_authorized_role
    msg := sprintf("角色 %s 未獲動作授權", [input.actor.role])
}

deny_reasons contains msg if {
    not purpose_permitted
    msg := sprintf("目的 '%s' 超出法定授權範圍", [input.context.purpose])
}

deny_reasons contains msg if {
    not hitl_satisfied
    msg := "受控寫回必須通過實質人工覆核，禁止 AI 自動提交"
}
