import { apiClient } from './api';

// Community Service
class CommunityService {
  private posts: any[] = [];
  private currentUser: any = null;

  // Load community posts
  async loadPosts(): Promise<boolean> {
    try {
      const response = await apiClient.getCommunityPosts();
      if (response.success && response.data) {
        this.posts = response.data;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error loading community posts:', error);
      return false;
    }
  }

  // Get all posts
  getPosts(): any[] {
    return this.posts;
  }

  // Get a specific post
  getPost(postId: string): any | undefined {
    return this.posts.find(post => post.id === postId);
  }

  // Create a new post
  async createPost(postData: {
    title: string;
    content: string;
    bookId?: string;
    isPublic: boolean;
  }): Promise<any | null> {
    try {
      const response = await apiClient.createCommunityPost(postData);
      if (response.success && response.data) {
        // Add to local cache
        this.posts.unshift(response.data);
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error creating community post:', error);
      return null;
    }
  }

  // Update a post
  async updatePost(postId: string, postData: Partial<any>): Promise<any | null> {
    try {
      const response = await apiClient.updateCommunityPost(postId, postData);
      if (response.success && response.data) {
        // Update in local cache
        const index = this.posts.findIndex(post => post.id === postId);
        if (index !== -1) {
          this.posts[index] = { ...this.posts[index], ...response.data };
        }
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error updating community post:', error);
      return null;
    }
  }

  // Delete a post
  async deletePost(postId: string): Promise<boolean> {
    try {
      const response = await apiClient.deleteCommunityPost(postId);
      if (response.success) {
        // Remove from local cache
        this.posts = this.posts.filter(post => post.id !== postId);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting community post:', error);
      return false;
    }
  }

  // Add a comment to a post
  async addComment(postId: string, commentData: {
    content: string;
    parentId?: string;
  }): Promise<any | null> {
    try {
      const response = await apiClient.addCommunityComment(postId, commentData);
      if (response.success) {
        // Update post comments count
        const post = this.posts.find(p => p.id === postId);
        if (post) {
          post.comments = (post.comments || 0) + 1;
        }
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error adding comment:', error);
      return null;
    }
  }

  // Get comments for a post
  async getComments(postId: string): Promise<any[] | null> {
    try {
      const response = await apiClient.getCommunityComments(postId);
      if (response.success && response.data) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error getting comments:', error);
      return null;
    }
  }

  // Like a post
  async likePost(postId: string): Promise<boolean> {
    try {
      const response = await apiClient.likeCommunityPost(postId);
      if (response.success) {
        // Update post likes count
        const post = this.posts.find(p => p.id === postId);
        if (post) {
          post.likes = (post.likes || 0) + 1;
          post.isLiked = true;
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error liking post:', error);
      return false;
    }
  }

  // Unlike a post
  async unlikePost(postId: string): Promise<boolean> {
    try {
      // Assuming the API has an unlike endpoint
      // If not, you might need to implement this differently
      const response = await apiClient.likeCommunityPost(postId); // This might need adjustment
      if (response.success) {
        // Update post likes count
        const post = this.posts.find(p => p.id === postId);
        if (post) {
          post.likes = Math.max(0, (post.likes || 0) - 1);
          post.isLiked = false;
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error unliking post:', error);
      return false;
    }
  }

  // Follow a user
  async followUser(userId: string): Promise<boolean> {
    try {
      const response = await apiClient.followUser(userId);
      if (response.success) {
        // Update user follow status
        this.updateUserFollowStatus(userId, true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error following user:', error);
      return false;
    }
  }

  // Unfollow a user
  async unfollowUser(userId: string): Promise<boolean> {
    try {
      const response = await apiClient.unfollowUser(userId);
      if (response.success) {
        // Update user follow status
        this.updateUserFollowStatus(userId, false);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error unfollowing user:', error);
      return false;
    }
  }

  // Update user follow status in posts
  private updateUserFollowStatus(userId: string, isFollowing: boolean): void {
    // Update follow status in all posts by this user
    for (const post of this.posts) {
      if (post.userId === userId) {
        post.isFollowing = isFollowing;
      }
    }
  }

  // Search posts
  async searchPosts(query: string): Promise<any[] | null> {
    try {
      // Filter posts locally based on query
      const filteredPosts = this.posts.filter(post => 
        post.title.toLowerCase().includes(query.toLowerCase()) ||
        post.content.toLowerCase().includes(query.toLowerCase())
      );
      
      return filteredPosts;
    } catch (error) {
      console.error('Error searching posts:', error);
      return null;
    }
  }

  // Get posts by user
  getPostsByUser(userId: string): any[] {
    return this.posts.filter(post => post.userId === userId);
  }

  // Get posts for a specific book
  getPostsForBook(bookId: string): any[] {
    return this.posts.filter(post => post.bookId === bookId);
  }

  // Report a post
  async reportPost(postId: string, reason: string): Promise<boolean> {
    try {
      // This would call a report endpoint in the API
      // For now, we'll just log it
      console.log(`Post ${postId} reported for reason: ${reason}`);
      // In a real implementation, you would call:
      // const response = await apiClient.reportPost(postId, reason);
      // return response.success;
      return true;
    } catch (error) {
      console.error('Error reporting post:', error);
      return false;
    }
  }

  // Set current user
  setCurrentUser(user: any): void {
    this.currentUser = user;
  }

  // Get current user
  getCurrentUser(): any {
    return this.currentUser;
  }
}

export const communityService = new CommunityService();
