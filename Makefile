PORT ?= 5173

.PHONY: run stop

run: stop
	@npm run dev -- --port $(PORT) --strictPort

stop:
	@if command -v fuser >/dev/null 2>&1; then \
		fuser -k -TERM $(PORT)/tcp >/dev/null 2>&1 || true; \
		for attempt in 1 2 3 4 5 6 7 8 9 10; do \
			if ! fuser $(PORT)/tcp >/dev/null 2>&1; then break; fi; \
			sleep 0.2; \
		done; \
		fuser -k -KILL $(PORT)/tcp >/dev/null 2>&1 || true; \
	else \
		echo 'fuser is required to clear the dev-server port (install psmisc).'; \
		exit 1; \
	fi
