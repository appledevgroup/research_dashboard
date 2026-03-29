import pandas as pd
import json
from datetime import datetime
import numpy as np

def analyze_water_alliance_data():
    """Analyze the Water Alliance data to extract global stats for the dashboard."""
    
    # Load the Excel file
    df = pd.read_excel('../../categorized_papers_final_20250728_211656.xlsx')
    
    print("Data shape:", df.shape)
    print("\nColumns:", df.columns.tolist())
    
    # Extract global stats
    stats = {}
    
    # Total publications - use distinct ArticleId count
    if 'ArticleId' in df.columns:
        stats['total_publications'] = df['ArticleId'].nunique()
        print(f"Total rows in dataset: {len(df)}")
        print(f"Distinct ArticleId count: {stats['total_publications']}")
    else:
        stats['total_publications'] = len(df)
        print(f"ArticleId column not found, using row count: {stats['total_publications']}")
    
    # FACULTY DATA VALIDATION FOR DASHBOARD 2
    print("\n" + "="*60)
    print("FACULTY DATA VALIDATION FOR DASHBOARD 2")
    print("="*60)
    
    # Active faculty - extract unique faculty from Faculty column
    if 'Faculty' in df.columns:
        # Split faculty names and get unique count
        all_faculty = []
        for faculty_list in df['Faculty'].dropna():
            if isinstance(faculty_list, str):
                # Split by common delimiters
                faculty_names = faculty_list.replace(';', ',').replace('|', ',').split(',')
                all_faculty.extend([name.strip() for name in faculty_names if name.strip()])
        
        unique_faculty = list(set(all_faculty))
        stats['active_faculty'] = len(unique_faculty)
        print(f"Sample faculty: {unique_faculty[:5]}")
    else:
        stats['active_faculty'] = 60  # Default from PRD
    
    # Research areas/subcategories
    if 'Subcategory' in df.columns:
        unique_subcategories = df['Subcategory'].nunique()
        stats['research_areas'] = unique_subcategories
        print(f"Unique subcategories: {df['Subcategory'].unique()}")
    else:
        stats['research_areas'] = 58  # Default from PRD
    
    # Hub information
    if 'Hub' in df.columns:
        unique_hubs = df['Hub'].nunique()
        stats['research_hubs'] = unique_hubs
        print(f"Unique hubs: {df['Hub'].unique()}")
    
    # Journal information
    if 'Journal' in df.columns:
        unique_journals = df['Journal'].nunique()
        stats['unique_journals'] = unique_journals
    
    # Time range - try to extract from Year column or parse from other date fields
    if 'Year' in df.columns:
        years = df['Year'].dropna()
        if len(years) > 0:
            stats['earliest_year'] = int(years.min())
            stats['latest_year'] = int(years.max())
            stats['time_range'] = f"{stats['earliest_year']}-{stats['latest_year']}"
    else:
        # Try to extract year from other columns
        stats['time_range'] = "2020-2024"  # Default range
    
    # Additional metrics for tiles
    if 'Hub' in df.columns:
        hub_counts = df['Hub'].value_counts()
        stats['hub_distribution'] = hub_counts.to_dict()
    
    if 'Subcategory' in df.columns:
        theme_counts = df['Subcategory'].value_counts()
        stats['top_themes'] = theme_counts.head(10).to_dict()
    
    # Save stats to JSON for use in web app
    with open('dashboard_stats.json', 'w') as f:
        json.dump(stats, f, indent=2)
    
    print(f"\nFinal extracted stats:")
    for key, value in stats.items():
        print(f"{key}: {value}")
    
    return stats

if __name__ == "__main__":
    stats = analyze_water_alliance_data()
