"""
Smart Theme Analysis for Dashboard 3: Research Theme Deep-Dive
Focused analysis to extract key patterns for visualization design
"""

import pandas as pd
import numpy as np
import json
from collections import Counter, defaultdict
from datetime import datetime

def analyze_themes_for_dashboard():
    """Analyze research themes with focus on visualization requirements"""
    
    print("🔍 Loading data for theme analysis...")
    df = pd.read_excel('../../categorized_papers_final_20250728_211656.xlsx')
    
    # Basic stats
    print(f"📊 Dataset: {len(df)} rows, {df['ArticleId'].nunique()} unique articles")
    
    # 1. THEME DISTRIBUTION ANALYSIS
    print("\n=== 1. THEME DISTRIBUTION ANALYSIS ===")
    theme_counts = df['Subcategory'].value_counts()
    print(f"Total themes: {len(theme_counts)}")
    
    # Categorize themes by size for smart grouping
    major_themes = theme_counts[theme_counts >= 50]
    medium_themes = theme_counts[(theme_counts >= 20) & (theme_counts < 50)]
    minor_themes = theme_counts[theme_counts < 20]
    
    print(f"Major themes (≥50 pubs): {len(major_themes)}")
    print(f"Medium themes (20-49 pubs): {len(medium_themes)}")
    print(f"Minor themes (<20 pubs): {len(minor_themes)}")
    
    print("\nTop 10 themes:")
    for i, (theme, count) in enumerate(major_themes.head(10).items(), 1):
        print(f"  {i:2d}. {theme}: {count}")
    
    # 2. THEME CO-OCCURRENCE ANALYSIS (for chord diagram)
    print("\n=== 2. THEME CO-OCCURRENCE ANALYSIS ===")
    
    # Group by ArticleId to find themes that appear together
    article_themes = df.groupby('ArticleId')['Subcategory'].apply(list).reset_index()
    
    # Count co-occurrences for top themes only (to manage complexity)
    top_themes = major_themes.head(15).index.tolist()
    cooccurrence_matrix = defaultdict(int)
    
    for themes_list in article_themes['Subcategory']:
        if len(themes_list) > 1:  # Only articles with multiple themes
            themes_in_top = [t for t in themes_list if t in top_themes]
            if len(themes_in_top) > 1:
                for i, theme1 in enumerate(themes_in_top):
                    for theme2 in themes_in_top[i+1:]:
                        pair = tuple(sorted([theme1, theme2]))
                        cooccurrence_matrix[pair] += 1
    
    print(f"Found {len(cooccurrence_matrix)} theme co-occurrence pairs")
    top_cooccurrences = sorted(cooccurrence_matrix.items(), key=lambda x: x[1], reverse=True)[:10]
    
    print("Top theme co-occurrences:")
    for (theme1, theme2), count in top_cooccurrences:
        print(f"  {theme1} ↔ {theme2}: {count} papers")
    
    # 3. THEME MATURITY ANALYSIS
    print("\n=== 3. THEME MATURITY ANALYSIS ===")
    df['Year'] = pd.to_datetime(df['PublishDate']).dt.year
    
    theme_temporal = df.groupby('Subcategory').agg({
        'Year': ['min', 'max', 'count'],
        'ArticleId': 'nunique'
    }).round(2)
    
    theme_temporal.columns = ['first_year', 'last_year', 'total_entries', 'unique_articles']
    theme_temporal['age'] = 2024 - theme_temporal['first_year']
    
    # Recent activity (2023-2024)
    recent_activity = df[df['Year'] >= 2023].groupby('Subcategory')['ArticleId'].nunique()
    theme_temporal['recent_activity'] = recent_activity.reindex(theme_temporal.index).fillna(0)
    theme_temporal['activity_ratio'] = theme_temporal['recent_activity'] / theme_temporal['unique_articles']
    
    # Categorize themes by maturity
    emerging = theme_temporal[theme_temporal['age'] <= 2]
    growing = theme_temporal[(theme_temporal['age'] > 2) & (theme_temporal['activity_ratio'] > 0.3)]
    mature = theme_temporal[(theme_temporal['age'] > 3) & (theme_temporal['unique_articles'] > 15)]
    
    print(f"Emerging themes (≤2 years old): {len(emerging)}")
    print(f"Growing themes (high recent activity): {len(growing)}")
    print(f"Mature themes (>3 years, >15 articles): {len(mature)}")
    
    # 4. HUB-THEME RELATIONSHIPS
    print("\n=== 4. HUB-THEME RELATIONSHIPS ===")
    hub_theme_crosstab = pd.crosstab(df['Hub'], df['Subcategory'])
    
    # Find themes that span multiple hubs
    themes_per_hub = (hub_theme_crosstab > 0).sum(axis=0)
    cross_hub_themes = themes_per_hub[themes_per_hub > 1].sort_values(ascending=False)
    
    print(f"Themes appearing in multiple hubs: {len(cross_hub_themes)}")
    print("Top cross-hub themes:")
    for theme, hub_count in cross_hub_themes.head(8).items():
        total_pubs = hub_theme_crosstab[theme].sum()
        hubs = hub_theme_crosstab.loc[hub_theme_crosstab[theme] > 0, theme].index.tolist()
        print(f"  {theme}: {hub_count} hubs, {total_pubs} pubs ({hubs})")
    
    # 5. RELEVANCE SCORE ANALYSIS
    print("\n=== 5. RELEVANCE SCORE ANALYSIS ===")
    relevance_by_theme = df.groupby('Subcategory')['RelevanceScore'].agg([
        'count', 'mean', 'std', 'min', 'max'
    ]).round(3)
    
    # Focus on themes with sufficient data
    significant_themes = relevance_by_theme[relevance_by_theme['count'] >= 10]
    
    print(f"Themes with ≥10 publications for quality analysis: {len(significant_themes)}")
    print("\nTop themes by average relevance score:")
    top_quality = significant_themes.sort_values('mean', ascending=False).head(8)
    for theme, stats in top_quality.iterrows():
        print(f"  {theme}: {stats['mean']:.3f} ± {stats['std']:.3f} ({int(stats['count'])} pubs)")
    
    # 6. EXPORT STRUCTURED DATA FOR DASHBOARD
    print("\n=== 6. PREPARING DASHBOARD DATA ===")
    
    dashboard_data = {
        'theme_distribution': {
            'major_themes': major_themes.to_dict(),
            'medium_themes': medium_themes.to_dict(),
            'minor_themes': minor_themes.to_dict()
        },
        'cooccurrence_network': {
            'top_themes': top_themes,
            'connections': [{'source': pair[0], 'target': pair[1], 'weight': weight} 
                          for pair, weight in top_cooccurrences]
        },
        'maturity_analysis': {
            'emerging': emerging.index.tolist(),
            'growing': growing.index.tolist(),
            'mature': mature.index.tolist(),
            'theme_stats': theme_temporal.to_dict('index')
        },
        'hub_relationships': {
            'cross_hub_themes': cross_hub_themes.to_dict(),
            'hub_theme_matrix': hub_theme_crosstab.to_dict()
        },
        'quality_metrics': {
            'theme_quality': significant_themes.to_dict('index')
        },
        'metadata': {
            'total_themes': len(theme_counts),
            'analysis_date': datetime.now().isoformat(),
            'top_themes_for_viz': top_themes
        }
    }
    
    # Save to JSON for dashboard use
    with open('theme_analysis_results.json', 'w') as f:
        json.dump(dashboard_data, f, indent=2, default=str)
    
    print(f"✅ Analysis complete! Data saved to theme_analysis_results.json")
    print(f"📈 Ready for Dashboard 3 implementation with {len(top_themes)} primary themes")
    
    return dashboard_data

if __name__ == "__main__":
    results = analyze_themes_for_dashboard()
