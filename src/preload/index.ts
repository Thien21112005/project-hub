import { contextBridge } from 'electron';

contextBridge.exposeInMainWorld('projectHub', {});
