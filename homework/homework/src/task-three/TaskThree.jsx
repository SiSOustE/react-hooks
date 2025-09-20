// homework/homework/src/task-three/TaskThree.jsx
import React from 'react';
import useSearchPosts from './useSearchPosts';
import './TaskThree.css';

export default function TaskThree() {
    const { search, setSearch, posts, loading, error } = useSearchPosts();

    return (
        <div className="TaskThree">
            <input 
                type="text" 
                value={search}
                onChange={(event) => setSearch(event.target.value)} 
                placeholder="Search posts"
                className="search-input"
            />
            
            {loading && <div className="loading">Loading...</div>}
            
            {error && <div className="error">Error: {error}</div>}
            
            <h1>Posts</h1>
            
            {posts.length === 0 && !loading && !error && search && (
                <div className="no-results">No posts found</div>
            )}
            
            <ul className="posts-list">
                {posts.map(item => (
                    <li key={item.id} className="post-item">
                        <h3>{item.title}</h3>
                        <p>{item.body}</p>
                    </li>
                ))}
            </ul>
        </div>
    );
}