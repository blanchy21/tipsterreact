'use client';

import React, { useState, useEffect, useRef } from 'react';
import { PlusCircle, X, ChevronDown, Send, Bold, Italic, List, Link as LinkIcon, Code, Heading, Eye, Image as ImageIcon, Upload } from 'lucide-react';
import { Post } from '@/lib/types';
import ContentModerationAlert from './ContentModerationAlert';
import { useContentModeration } from './ContentModerationAlert';
import ReactMarkdown from 'react-markdown';

interface PostModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (post: Omit<Post, 'id' | 'user' | 'createdAt' | 'likes' | 'comments' | 'views' | 'likedBy'>) => void;
  selectedSport?: string;
}

const sports = [
  'Football',
  'Basketball',
  'Tennis',
  'Baseball',
  'Hockey',
  'Cricket',
  'Golf',
  'Boxing',
  'MMA',
  'Esports',
  'Rugby',
  'Volleyball',
  'Badminton',
  'Table Tennis',
  'Snooker',
  'Darts',
  'Cycling',
  'Formula 1',
  'MotoGP',
  'American Football',
  'NBA',
  'MLB',
  'NHL'
];

export default function PostModal({ open, onClose, onSubmit, selectedSport }: PostModalProps) {
  const [sport, setSport] = useState('Football');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [showSportDropdown, setShowSportDropdown] = useState(false);
  const [showModerationAlert, setShowModerationAlert] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const contentRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { isModerating, moderationResult, moderateContent, clearResult } = useContentModeration();

  useEffect(() => {
    if (open) {
      // Use the selected sport from sidebar, or default to Football
      setSport(selectedSport && selectedSport !== 'All Sports' ? selectedSport : 'Football');
      setTitle('');
      setContent('');
      setTags('');
      setImageUrl('');
      setShowImageInput(false);
      setIsUploadingImage(false);
    }
  }, [open, selectedSport]);

  // Insert markdown formatting at cursor position
  const insertMarkdown = (before: string, after: string = '', placeholder: string = '') => {
    const textarea = contentRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const textToInsert = selectedText || placeholder;
    
    const newContent = 
      content.substring(0, start) +
      before +
      textToInsert +
      after +
      content.substring(end);
    
    setContent(newContent);
    
    // Set cursor position after inserted text
    setTimeout(() => {
      const newCursorPos = start + before.length + textToInsert.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos + after.length);
      textarea.focus();
    }, 0);
  };

  const handleMarkdownFormat = (type: string) => {
    switch (type) {
      case 'bold':
        insertMarkdown('**', '**', 'bold text');
        break;
      case 'italic':
        insertMarkdown('*', '*', 'italic text');
        break;
      case 'heading':
        insertMarkdown('## ', '', 'Heading');
        break;
      case 'list':
        insertMarkdown('- ', '', 'List item');
        break;
      case 'link':
        insertMarkdown('[', '](url)', 'link text');
        break;
      case 'code':
        insertMarkdown('`', '`', 'code');
        break;
      case 'image':
        setShowImageInput(true);
        break;
    }
  };

  const handleImageInsert = (url: string) => {
    if (url.trim()) {
      insertMarkdown('![', `](${url.trim()})`, 'Image description');
      setImageUrl('');
      setShowImageInput(false);
    }
  };

  // Upload image to a service and get a clean URL
  const uploadImageToService = async (file: File): Promise<string> => {
    // Simulate upload delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Example implementation for different services:
    
    // Option 1: IPFS (decentralized, good for Hive)
    // const formData = new FormData();
    // formData.append('file', file);
    // const response = await fetch('/api/upload-ipfs', { method: 'POST', body: formData });
    // const { hash } = await response.json();
    // return `https://ipfs.io/ipfs/${hash}`;
    
    // Option 2: Imgur
    // const formData = new FormData();
    // formData.append('image', file);
    // const response = await fetch('https://api.imgur.com/3/image', {
    //   method: 'POST',
    //   headers: { 'Authorization': 'Client-ID YOUR_CLIENT_ID' },
    //   body: formData
    // });
    // const data = await response.json();
    // return data.data.link;
    
    // Option 3: Hive's image service (like PeakD uses)
    // const formData = new FormData();
    // formData.append('file', file);
    // const response = await fetch('https://images.hive.blog/upload', {
    //   method: 'POST',
    //   body: formData
    // });
    // return response.url;
    
    // For demo purposes, return a realistic-looking URL
    const fileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const randomId = Math.random().toString(36).substring(2, 15);
    return `https://images.hive.blog/upload/${randomId}-${fileName}`;
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || isUploadingImage) return;

    setIsUploadingImage(true);
    const fileName = file.name.split('.')[0];
    
    try {
      // Upload to service and get clean URL
      const imageUrl = await uploadImageToService(file);
      
      // Insert the image markdown with the uploaded URL
      insertMarkdown('', `![${fileName}](${imageUrl})`, '');
      
    } catch (error) {
      console.error('Image upload failed:', error);
      alert('Failed to upload image. Please try again or use an image URL instead.');
    } finally {
      setIsUploadingImage(false);
      // Clear the file input so the same file can be uploaded again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      return;
    }

    const tagArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

    // Moderate content before submitting
    const moderationResult = await moderateContent(content, title);
    
    if (!moderationResult.isApproved) {
      setShowModerationAlert(true);
      return;
    }

    onSubmit({
      sport,
      title: title.trim(),
      content: content.trim(),
      tags: tagArray,
      imageUrl: imageUrl.trim() || undefined
    });

    onClose();
  };

  const handleApproveAnyway = () => {
    setShowModerationAlert(false);
    clearResult();
    
    const tagArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
    onSubmit({
      sport,
      title: title.trim(),
      content: content.trim(),
      tags: tagArray,
      imageUrl: imageUrl.trim() || undefined
    });
    onClose();
  };

  const handleDismissModeration = () => {
    setShowModerationAlert(false);
    clearResult();
  };

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50">
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm" 
        onClick={onClose}
      />
      <div className="relative w-full h-full bg-slate-900 border border-slate-700 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sky-500/20 flex items-center justify-center">
              <PlusCircle className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">Create Discussion</h2>
              <p className="text-sm text-slate-400">Share your thoughts with the community</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>
        
        {/* Split View Container */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Editor */}
          <div className="w-1/2 border-r border-slate-700 flex flex-col bg-slate-900">
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Content Moderation Alert */}
          {showModerationAlert && moderationResult && (
            <ContentModerationAlert
              result={moderationResult}
              onDismiss={handleDismissModeration}
              onApprove={handleApproveAnyway}
            />
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Sport
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowSportDropdown(!showSportDropdown)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors"
                >
                  <span className="text-slate-200">{sport}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showSportDropdown ? 'rotate-180' : ''}`} />
                </button>
                {showSportDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-10 max-h-48 overflow-y-auto">
                    {sports.map((sportOption) => (
                      <button
                        key={sportOption}
                        type="button"
                        onClick={() => {
                          setSport(sportOption);
                          setShowSportDropdown(false);
                        }}
                        className="w-full text-left px-4 py-3 hover:bg-slate-700/50 transition-colors text-slate-200"
                      >
                        {sportOption}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What's your discussion about?"
                className="w-full px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-lg focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/20 outline-none text-slate-200 placeholder:text-slate-400"
                required
              />
            </div>

            <div>
              <label className="flex items-center justify-between text-sm font-medium text-slate-200 mb-2">
                <span>Content (Markdown supported)</span>
                <span className="text-xs text-slate-500">Use markdown for formatting</span>
              </label>
              
              {/* Markdown Formatting Toolbar */}
              <div className="flex items-center gap-1 p-2 bg-slate-800/50 border border-slate-600 rounded-t-lg border-b-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('bold')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="Bold (**text**)"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('italic')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="Italic (*text*)"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('heading')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="Heading (## text)"
                >
                  <Heading className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('list')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="List (- item)"
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('link')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="Link ([text](url))"
                >
                  <LinkIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('image')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="Image (![alt](url))"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingImage}
                  className={`p-2 rounded hover:bg-slate-700/50 transition-colors relative ${
                    isUploadingImage 
                      ? 'text-slate-600 cursor-not-allowed' 
                      : 'text-slate-400 hover:text-sky-400'
                  }`}
                  title={isUploadingImage ? "Uploading..." : "Upload Image"}
                >
                  <div className="relative">
                    <ImageIcon className={`w-4 h-4 ${isUploadingImage ? 'animate-pulse' : ''}`} />
                    {!isUploadingImage && (
                      <PlusCircle className="w-2 h-2 absolute -bottom-0.5 -right-0.5 bg-slate-900 rounded-full" />
                    )}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handleMarkdownFormat('code')}
                  className="p-2 rounded hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-sky-400"
                  title="Code (`code`)"
                >
                  <Code className="w-4 h-4" />
                </button>
              </div>

              {/* Hidden file input for image uploads */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              {/* Image URL input */}
              {showImageInput && (
                <div className="p-3 bg-slate-800/50 border border-slate-600 rounded-lg">
                  <div className="flex items-center gap-2">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Enter image URL..."
                      className="flex-1 px-3 py-2 bg-slate-800/50 border border-slate-600 rounded text-slate-200 placeholder:text-slate-400 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleImageInsert(imageUrl)}
                      className="px-3 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded text-sm"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowImageInput(false)}
                      className="px-3 py-2 text-slate-400 hover:text-slate-200 text-sm"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Markdown Text Editor */}
              <textarea
                ref={contentRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Share your thoughts in markdown...

Examples:
**bold text**
*italic text*
## Heading
- List item
[link text](url)
`code`"
                className="w-full min-h-[300px] px-4 py-3 bg-slate-800/50 border border-slate-600 rounded-b-lg focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/20 outline-none text-slate-200 resize-y font-mono text-sm"
                style={{ minHeight: '300px' }}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200 mb-2">
                Tags (comma-separated)
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., football, analysis, premier-league"
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg focus:border-sky-500/50 focus:ring-2 focus:ring-sky-500/20 outline-none text-slate-200 placeholder:text-slate-500"
              />
            </div>
          </div>
              </div>
              
              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-700 bg-slate-800/30 flex-shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title.trim() || !content.trim() || isModerating}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-sky-500 hover:bg-sky-600 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {isModerating ? 'Checking content...' : 'Post Discussion'}
                </button>
              </div>
            </form>
          </div>

          {/* Right Panel - Preview */}
          <div className="w-1/2 flex flex-col bg-slate-700/40">
            <div className="p-4 border-b border-slate-700 bg-slate-800/70 flex items-center gap-2 flex-shrink-0">
              <Eye className="w-4 h-4 text-sky-400" />
              <h3 className="text-sm font-semibold text-slate-200">Live Preview</h3>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {/* Preview Content */}
              {title || content ? (
                <div className="prose prose-invert prose-slate max-w-none">
                  {title && <h1 className="text-2xl font-bold text-white mb-4">{title}</h1>}
                  {sport && (
                    <div className="mb-4">
                      <span className="inline-block px-3 py-1 bg-sky-500/20 text-sky-400 rounded-full text-sm">
                        {sport}
                      </span>
                    </div>
                  )}
                  {content ? (
                    <ReactMarkdown
                      className="text-slate-300 leading-relaxed"
                      components={{
                        h1: ({node, ...props}) => <h1 className="text-3xl font-bold text-white mt-6 mb-4" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-2xl font-bold text-white mt-5 mb-3" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-xl font-bold text-white mt-4 mb-2" {...props} />,
                        p: ({node, ...props}) => <p className="text-slate-300 mb-4 leading-relaxed" {...props} />,
                        strong: ({node, ...props}) => <strong className="text-white font-bold" {...props} />,
                        em: ({node, ...props}) => <em className="text-sky-300 italic" {...props} />,
                        a: ({node, ...props}) => <a className="text-sky-400 hover:text-sky-300 underline" {...props} />,
                        ul: ({node, ...props}) => <ul className="list-disc list-inside mb-4 space-y-1 text-slate-300" {...props} />,
                        ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-4 space-y-1 text-slate-300" {...props} />,
                        li: ({node, ...props}) => <li className="text-slate-300" {...props} />,
                        code: ({node, inline, ...props}: any) => 
                          inline ? 
                            <code className="bg-slate-800 text-sky-300 px-1.5 py-0.5 rounded text-sm font-mono" {...props} /> :
                            <code className="block bg-slate-800 text-sky-300 p-4 rounded-lg text-sm font-mono overflow-x-auto mb-4" {...props} />,
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-sky-500 pl-4 italic text-slate-400 mb-4" {...props} />,
                        img: ({node, ...props}: any) => (
                          <img 
                            className="max-w-full h-auto rounded-lg my-4 border border-slate-700" 
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'block';
                              target.style.padding = '2rem';
                              target.style.background = '#1e293b';
                              target.style.color = '#94a3b8';
                              target.alt = `⚠️ Image preview unavailable: ${props.alt || 'image'}`;
                            }}
                            {...props} 
                          />
                        ),
                      }}
                    >
                      {content}
                    </ReactMarkdown>
                  ) : (
                    <p className="text-slate-500 italic">Start typing to see preview...</p>
                  )}
                  {tags && (
                    <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-white/10">
                      {tags.split(',').map((tag, i) => (
                        tag.trim() && (
                          <span key={i} className="px-2 py-1 bg-white/5 text-slate-400 rounded text-xs">
                            #{tag.trim()}
                          </span>
                        )
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500">
                  <div className="text-center">
                    <Eye className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Preview will appear here</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
