#include "wildrune/world.hpp"
#include <array>
#include <cmath>
#include <cstdlib>
#include <iostream>
#include <string>
namespace {
using namespace wildrune;
void expect(bool ok,const std::string& message){if(!ok){std::cerr<<"FAIL: "<<message<<'\n';std::exit(1);}}
void walk_to(WorldCore& w,int id){auto t=w.target_position(id);for(int i=0;i<800;++i){float dx=t.x-w.player_x(),dz=t.z-w.player_z(),d=std::sqrt(dx*dx+dz*dz);if(d<=1.35F)return;w.move(dx/d,dz/d,.1F);}expect(false,"reaches interaction target");}
void gather(WorldCore& w,int count){for(int id=1;id<=count;++id){walk_to(w,id);expect(w.interact(id)==WorldInteractResult::Gathered,"resource gathers");}}
void gather_ids(WorldCore& w,const std::array<int,6>& ids){for(int id:ids){walk_to(w,id);expect(w.interact(id)==WorldInteractResult::Gathered,"resource gathers");}}
void discover(WorldCore& w,int first,int count){for(int i=0;i<count;++i){int id=first+i;walk_to(w,id);expect(w.interact(id)==WorldInteractResult::DiscoveryFound,"discovery records");}}
void roundtrip(const WorldCore& w,int region){WorldCore loaded;auto s=w.save_data();expect(loaded.load_state(s),"boundary save loads");expect(loaded.active_region()==region,"boundary region persists");expect(loaded.player_x()==w.player_x()&&loaded.player_z()==w.player_z(),"boundary position persists");}
}
int main(){
 WorldCore w;expect(w.active_region()==0&&!w.completed(),"new world starts in Grove");
 gather_ids(w,{1,2,3,9,10,11});expect(w.wood()==3&&w.stone()==3,"Grove supplies crafting materials plus runestone reserve");walk_to(w,4);expect(w.interact(4)==WorldInteractResult::PuzzleOpened,"Grove puzzle opens");
 expect(w.activate_glyph(1)==PuzzleResult::Progress,"Grove glyph 1");expect(w.activate_glyph(0)==PuzzleResult::Progress,"Grove glyph 2");expect(w.activate_glyph(2)==PuzzleResult::Solved,"Grove sequence solves");
 walk_to(w,5);expect(w.interact(5)==WorldInteractResult::RunestoneRestored,"Grove restores");expect(w.wood()==2&&w.stone()==2,"Grove keeps gathered surplus after restoration");expect(w.transition_to_next()==WorldTransitionResult::EnteredNextRegion,"transition to Hollow");roundtrip(w,1);
 gather(w,5);discover(w,8,1);walk_to(w,6);expect(w.interact(6)==WorldInteractResult::PuzzleOpened,"Hollow console opens");
 expect(w.set_flow_gate(0,1)==PuzzleResult::Progress,"first flow gate");expect(w.set_flow_gate(1,2)==PuzzleResult::Progress,"second flow gate");expect(w.set_flow_gate(2,0)==PuzzleResult::Solved,"flow routing solves");
 walk_to(w,7);expect(w.interact(7)==WorldInteractResult::RunestoneRestored,"Hollow restores");expect(w.transition_to_next()==WorldTransitionResult::EnteredNextRegion,"transition to Reach");roundtrip(w,2);
 gather(w,6);discover(w,9,2);walk_to(w,7);expect(w.interact(7)==WorldInteractResult::PuzzleOpened,"Reach console opens");
 expect(w.set_reflector_angle(0,20)==PuzzleResult::Progress,"reflector one aligns");expect(w.set_reflector_angle(1,145)==PuzzleResult::Progress,"reflector two aligns");expect(w.set_reflector_angle(2,265)==PuzzleResult::Solved,"light alignment solves");
 walk_to(w,8);expect(w.interact(8)==WorldInteractResult::RunestoneRestored,"final runestone restores");expect(w.completed(),"all three runestones unlock completion");expect(w.transition_to_next()==WorldTransitionResult::Completed,"final sequence is available");roundtrip(w,2);
 WorldCore loaded;auto final=w.save_data();expect(loaded.load_state(final)&&loaded.completed(),"completed save round-trips");
 auto bad=final;bad.regions[1].wood=99;expect(!loaded.load_state(bad)&&loaded.completed(),"invalid load is rejected transactionally");
 bad=final;bad.active_region=0;expect(!loaded.load_state(bad),"progress cannot roll back to an earlier region");
 bad=final;bad.regions[2].puzzle_aux_mask=1;expect(!loaded.load_state(bad),"corrupt puzzle completion is rejected");
 std::cout<<"WILDRUNE world progression tests passed\n";return 0;
}
