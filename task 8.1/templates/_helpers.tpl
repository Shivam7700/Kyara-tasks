
{{- define "model-platform.fullname" -}}
{{ .Release.Name }}-{{ .Chart.Name }}
{{- end }}
