import React, { useState, useCallback } from 'react';
import { ChatData, Message } from './types';
import { computeAnalytics, ComputedAnalytics } from './analytics';
import Dashboard from './components/Dashboard';
import './App.css';

function fixEncoding(s: string): string {
  try {
    const bytes = new Uint8Array(s.split('').map(c => c.charCodeAt(0)));
    return new TextDecoder('utf-8').decode(bytes);
  } catch {
    return s;
  }
}

function fixMessage(msg: any): Message {
  const result: any = { ...msg };
  if (result.sender_name) result.sender_name = fixEncoding(result.sender_name);
  if (result.content) result.content = fixEncoding(result.content);
  if (result.reactions) {
    result.reactions = result.reactions.map((r: any) => ({
      reaction: fixEncoding(r.reaction),
      actor: fixEncoding(r.actor),
    }));
  }
  if (result.share) {
    result.share = {
      ...result.share,
      link: result.share.link,
      share_text: result.share.share_text ? fixEncoding(result.share.share_text) : undefined,
    };
  }
  return result;
}

function parseFiles(files: any[]): ChatData {
  let allMessages: Message[] = [];
  let participants: string[] = [];
  let title = 'Group Chat';

  for (const fileData of files) {
    if (fileData.participants && participants.length === 0) {
      participants = fileData.participants.map((p: any) => fixEncoding(p.name));
    }
    if (fileData.title && title === 'Group Chat') {
      title = fixEncoding(fileData.title);
    }
    if (fileData.messages) {
      allMessages = allMessages.concat(fileData.messages.map(fixMessage));
    }
  }

  return { participants, messages: allMessages, title };
}

function App() {
  const [data, setData] = useState<ChatData | null>(null);
  const [analytics, setAnalytics] = useState<ComputedAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const processFiles = useCallback(async (fileList: FileList) => {
    setLoading(true);
    setError(null);

    try {
      const jsonFiles = Array.from(fileList).filter(
        f => f.name.endsWith('.json') && f.name.startsWith('message')
      );

      if (jsonFiles.length === 0) {
        setError('No message_*.json files found. Please select Instagram export JSON files (message_1.json, message_2.json, etc.)');
        setLoading(false);
        return;
      }

      const parsed = await Promise.all(
        jsonFiles.map(f => f.text().then(text => JSON.parse(text)))
      );

      const chatData = parseFiles(parsed);

      if (chatData.messages.length === 0) {
        setError('No messages found in the uploaded files.');
        setLoading(false);
        return;
      }

      setData(chatData);
      const computed = computeAnalytics(chatData);
      setAnalytics(computed);
      setLoading(false);
    } catch (err: any) {
      setError(`Error processing files: ${err.message}`);
      setLoading(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    if (e.dataTransfer.items) {
      const items = Array.from(e.dataTransfer.items);
      const entry = items[0]?.webkitGetAsEntry?.();
      if (entry?.isDirectory) {
        const reader = (entry as any).createReader();
        reader.readEntries((entries: any[]) => {
          const files: File[] = [];
          let remaining = entries.length;
          if (remaining === 0) {
            setError('Empty directory');
            return;
          }
          entries.forEach((ent: any) => {
            if (ent.isFile) {
              ent.file((f: File) => {
                files.push(f);
                remaining--;
                if (remaining === 0) {
                  const dt = new DataTransfer();
                  files.forEach(f => dt.items.add(f));
                  processFiles(dt.files);
                }
              });
            } else {
              remaining--;
              if (remaining === 0 && files.length > 0) {
                const dt = new DataTransfer();
                files.forEach(f => dt.items.add(f));
                processFiles(dt.files);
              }
            }
          });
        });
        return;
      }
    }

    if (e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <h2>Analyzing messages...</h2>
        <p>Computing insights from your Instagram chat export</p>
      </div>
    );
  }

  if (data && analytics) {
    return (
      <div>
        <button className="reset-btn" onClick={() => { setData(null); setAnalytics(null); }}>
          Upload Different Chat
        </button>
        <Dashboard data={data} analytics={analytics} />
      </div>
    );
  }

  return (
    <div className="upload-screen">
      <div
        className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
      >
        <div className="upload-icon">💬</div>
        <h1>Instagram Chat Analytics</h1>
        <p className="upload-desc">
          Upload your Instagram group chat export to get detailed analytics and insights
        </p>

        <div className="upload-actions">
          <label className="upload-btn">
            Select message_*.json files
            <input
              type="file"
              multiple
              accept=".json"
              onChange={handleFileInput}
              style={{ display: 'none' }}
            />
          </label>
        </div>

        <p className="upload-hint">
          Or drag and drop your JSON files here
        </p>

        <div className="upload-instructions">
          <h3>How to get your data:</h3>
          <ol>
            <li>Go to Instagram Settings → Accounts Centre → Your information and permissions</li>
            <li>Select "Download your information"</li>
            <li>Choose "Messages" and select JSON format</li>
            <li>Download and extract the ZIP file</li>
            <li>Find your chat folder under <code>messages/inbox/[chat_name]/</code></li>
            <li>Upload the <code>message_1.json</code>, <code>message_2.json</code>, etc. files here</li>
          </ol>
        </div>

        {error && <div className="upload-error">{error}</div>}
      </div>
    </div>
  );
}

export default App;
