{{- define "medicitas.name" -}}medicitas{{- end }}
{{- define "medicitas.fullname" -}}{{ .Release.Name }}{{- end }}
{{- define "medicitas.labels" -}}
app.kubernetes.io/name: {{ include "medicitas.name" . }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
helm.sh/chart: {{ .Chart.Name }}-{{ .Chart.Version | replace "+" "_" }}
{{- end }}
{{- define "medicitas.secretName" -}}{{ include "medicitas.fullname" . }}-secrets{{- end }}
{{- define "medicitas.dbHost" -}}{{ include "medicitas.fullname" . }}-postgres{{- end }}
