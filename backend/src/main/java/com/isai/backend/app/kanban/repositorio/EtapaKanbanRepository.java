package com.isai.backend.app.kanban.repositorio;

import com.isai.backend.app.kanban.modelo.EtapaKanban;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EtapaKanbanRepository extends JpaRepository<EtapaKanban, Long> {

    List<EtapaKanban> findAllByOrderByOrdenAsc();
}
