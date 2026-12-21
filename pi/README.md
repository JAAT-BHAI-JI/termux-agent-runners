# Pi (`@earendil-works/pi-coding-agent`) on Termux

`pi` runs natively under Termux's Node.js runtime once installed globally:

```bash
npm install -g @earendil-works/pi-coding-agent
```

## Shared Skills Layout

To share skills across `pi`, `omp`, and other agents without duplicating files, symlink `~/.pi/agent/skills/<skill>` to `~/.agents/skills/<skill>`.
